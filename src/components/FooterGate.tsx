"use client";
import { usePathname } from "next/navigation";

const TASK_SCREENS = ["/items/", "/list", "/login", "/halls", "/vendors", "/hub", "/bookings", "/me"];

/** The site footer. On phones it is left off screens where someone is mid-task. */
export function FooterGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const task = TASK_SCREENS.some((p) => path.startsWith(p));
  return <footer className={`luxury-footer ${task ? "wide-only" : ""}`}>{children}</footer>;
}
