import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";

const TILES = [
  { pillar: "venues", title: "Halls & Venues", sub: "Marquees, ballrooms & gardens", img: "/images/real/tile-banquet-hall.jpg", feature: true },
  { pillar: "fashion", title: "Attire & Footwear", sub: "Aso-ebi, agbada, gele & coral beads", img: "/images/real/tile-benin-bride-coral.jpg" },
  { pillar: "services", title: "Catering", sub: "Party jollof & small chops", img: "/images/real/tile-small-chops.jpg" },
  { pillar: "equipment", title: "Event Equipment", sub: "Canopies, chairs, coolers & pots", img: "/images/real/tile-wedding-canopies.jpg" },
  { pillar: "souvenirs", title: "Custom Souvenirs", sub: "Hand fans, gifts & more, made in-house", img: "/images/real/tile-igbo-hand-fans.jpg" },
];

/** Large photo tiles for each part of the marketplace. */
export function CategoryTiles() {
  return (
    <div className="cat-tiles">
      {TILES.map((t) => (
        <Link
          key={t.pillar}
          href={`/?pillar=${t.pillar}#catalog`}
          className={`cat-tile ${t.feature ? "feature" : ""}`}
        >
          <Image src={t.img} alt="" fill sizes={t.feature ? "(max-width: 899px) 100vw, 520px" : "(max-width: 899px) 50vw, 370px"} />
          <span className="cat-tile-shade" aria-hidden="true" />
          <span className="cat-tile-text">
            <span className="cat-tile-title">{t.title}</span>
            <span className="cat-tile-sub">{t.sub}</span>
          </span>
          <span className="cat-tile-arrow" aria-hidden="true">
            <Icon name="arrow" size={16} stroke={2.2} />
          </span>
        </Link>
      ))}
    </div>
  );
}
