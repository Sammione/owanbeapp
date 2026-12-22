"use client";
import { useEffect } from "react";

/** Scrolls sideways menus so the chosen one isn't cut off at the edge of a phone. */
export function ActiveIntoView({ rows, current }: { rows: string; current: string }) {
  useEffect(() => {
    document.querySelectorAll<HTMLElement>(rows).forEach((row) => {
      const on = row.querySelector<HTMLElement>(".active");
      if (!on) return;
      const gap = on.getBoundingClientRect().left - row.getBoundingClientRect().left;
      row.scrollLeft += gap - (row.clientWidth - on.clientWidth) / 2;
    });
  }, [rows, current]);
  return null;
}
