import Link from "next/link";
import { Icon } from "@/components/Icon";

const TILES = [
  { pillar: "venues", title: "Halls & Venues", sub: "Marquees, ballrooms & gardens", img: "/images/hall_garden_marquee.jpg", feature: true },
  { pillar: "fashion", title: "Attire & Footwear", sub: "Aso-ebi, agbada, gele & shoes", img: "/images/shoes_bridal_heels.jpg" },
  { pillar: "services", title: "Catering", sub: "Party jollof & small chops", img: "/images/equipment_chafing_dishes.jpg" },
  { pillar: "equipment", title: "Event Equipment", sub: "Coolers, pots & canopies", img: "/images/equipment_cooler_150l.jpg" },
  { pillar: "souvenirs", title: "Custom Souvenirs", sub: "Made in-house by OwambeFit", img: "/images/souvenir_tumbler.jpg" },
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
          <img src={t.img} alt="" loading="lazy" />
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
