"use client";
import { useEffect } from "react";

const TYPING = "input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=date]), textarea";

/**
 * Marks the page while the on-screen keyboard is up, so the bottom bars can step
 * aside and leave room for the form (see phone.css).
 */
export function KeyboardWatcher() {
  useEffect(() => {
    const root = document.documentElement;
    const view = window.visualViewport;
    let width = window.innerWidth;
    let tallest = view?.height ?? window.innerHeight;

    const update = () => {
      const height = view?.height ?? window.innerHeight;
      if (window.innerWidth !== width) {
        // The phone was turned: start measuring again.
        width = window.innerWidth;
        tallest = height;
      }
      tallest = Math.max(tallest, height);
      const typing = !!document.activeElement?.matches(TYPING);
      root.toggleAttribute("data-keyboard", typing && height < tallest * 0.8);
    };

    const target: EventTarget = view ?? window;
    target.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      target.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      root.removeAttribute("data-keyboard");
    };
  }, []);

  return null;
}
