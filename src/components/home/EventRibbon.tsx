import Link from "next/link";

const RIBBON = [
  { label: "Weddings", event: "Wedding" },
  { label: "Burials", event: "Burial" },
  { label: "Naming Ceremonies", event: "Naming" },
  { label: "Birthdays", event: "Birthday" },
  { label: "Church Thanksgiving", event: "Church" },
  { label: "Owambe Parties", event: "Party" },
];

/** A slow-scrolling strip of celebration types. Each word filters the catalogue. */
export function EventRibbon() {
  const row = (hidden: boolean) =>
    RIBBON.map((r) => (
      <span key={`${r.label}-${hidden}`} className="ribbon-item">
        <Link
          href={`/?event=${encodeURIComponent(r.event)}#catalog`}
          tabIndex={hidden ? -1 : undefined}
        >
          {r.label}
        </Link>
        <span className="ribbon-bead" aria-hidden="true" />
      </span>
    ));

  return (
    <nav className="event-ribbon" aria-label="Shop by celebration">
      <div className="ribbon-track">
        <div className="ribbon-set">{row(false)}</div>
        <div className="ribbon-set" aria-hidden="true">{row(true)}</div>
      </div>
    </nav>
  );
}
