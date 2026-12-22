"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

/** Account tabs. On phones the row scrolls, so bring the current tab into view. */
export function Tabs({ tabs, current, mode }: { tabs: readonly { key: string; label: string }[]; current: string; mode: string }) {
  const row = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>("a.on");
    if (row.current && on) row.current.scrollLeft = on.offsetLeft - (row.current.clientWidth - on.clientWidth) / 2;
  }, [current, mode]);

  return (
    <nav className="tabs" aria-label="Account sections" ref={row}>
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={`/me?mode=${mode}&tab=${t.key}`}
          className={current === t.key ? "on" : ""}
          aria-current={current === t.key ? "page" : undefined}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
