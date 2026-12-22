"use client";
import { Icon } from "./Icon";

export const OPEN_SUPPORT = "owambe:open-support";

/** Header button for phones. The floating button covered prices on small screens. */
export function SupportButton() {
  return (
    <button
      type="button"
      className="header-icon-btn"
      onClick={() => window.dispatchEvent(new Event(OPEN_SUPPORT))}
      aria-label="Open Customer Support & Complaints Desk"
    >
      <Icon name="support" size={20} stroke={2} />
    </button>
  );
}
