import type { Metadata } from "next";
import { PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Photo credits | OwambeFit",
  description: "Credits and licences for the photographs used on OwambeFit.",
};

export default function CreditsPage() {
  return (
    <div className="container narrow" style={{ maxWidth: 820 }}>
      <div className="stack g8">
        <span className="hero-kicker">Thank you</span>
        <h1>Photo credits</h1>
        <p className="muted">
          The photographs on our home, About and Bundles pages are real images shared by photographers on
          Wikimedia Commons under free licences. Listing photos are supplied by our vendors.
        </p>
      </div>

      <ul className="credits-list">
        {PHOTO_CREDITS.map((c) => (
          <li key={c.file} className="credit-row">
            <img src={c.file} alt="" loading="lazy" />
            <div className="stack g4" style={{ minWidth: 0 }}>
              <span className="tiny-label" style={{ color: "var(--accent-gold)" }}>{c.usedFor}</span>
              <a href={c.source} target="_blank" rel="noopener noreferrer" className="strong credit-title">
                {c.title}
              </a>
              <span className="small muted">
                Photo by {c.author} ·{" "}
                <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer license">{c.license}</a>
                {c.license !== "CC0" && " · resized"}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
