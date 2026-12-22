"use client";
import { useEffect, useRef } from "react";

/**
 * Panels that slide over the page (basket, support, reviews) should behave like
 * sheets in a phone app: the page behind stays still and Back closes the panel.
 */

type Closer = () => void;
type CloseWatcherLike = { onclose: (() => void) | null; destroy: () => void };

declare global {
  interface Window {
    /** Called by the Android app when Back is pressed. True means a panel was closed. */
    owambeHandleBack?: () => boolean;
    /** Provided by the Android app. */
    OwambeApp?: { setRefreshEnabled: (enabled: boolean) => void };
  }
}

const open: Closer[] = [];

function sync() {
  const anyOpen = open.length > 0;
  document.documentElement.toggleAttribute("data-sheet-open", anyOpen);
  try {
    // Pull-to-refresh would otherwise reload the page while someone scrolls the panel.
    window.OwambeApp?.setRefreshEnabled(!anyOpen);
  } catch {}
}

function closeTop() {
  const top = open[open.length - 1];
  if (!top) return false;
  top();
  return true;
}

export function useSheet(isOpen: boolean, close: Closer) {
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (!isOpen) return;
    const closer = () => closeRef.current();
    open.push(closer);
    window.owambeHandleBack = closeTop;
    sync();

    // Chrome on Android sends its Back gesture here; elsewhere fall back to Escape.
    let watcher: CloseWatcherLike | null = null;
    const Watcher = (window as unknown as { CloseWatcher?: new () => CloseWatcherLike }).CloseWatcher;
    try {
      if (Watcher) {
        watcher = new Watcher();
        watcher.onclose = closer;
      }
    } catch {}
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open[open.length - 1] === closer) closer();
    };
    if (!watcher) window.addEventListener("keydown", onKey);

    return () => {
      const at = open.indexOf(closer);
      if (at >= 0) open.splice(at, 1);
      sync();
      watcher?.destroy();
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);
}
