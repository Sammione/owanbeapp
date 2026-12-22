import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ItemCard } from "@/components/ItemCard";
import { Icon } from "@/components/Icon";
import {
  AREAS,
  EVENTS,
  CATEGORIES,
  COLORS,
  FASHION_CATEGORIES,
  VENUE_CATEGORIES,
  EQUIPMENT_CATEGORIES,
  SERVICE_CATEGORIES,
  SOUVENIR_CATEGORIES,
} from "@/lib/constants";
import { DEMO_VENUES } from "@/lib/demo-venues";
import { DEMO_SOUVENIRS } from "@/lib/demo-souvenirs";
import { BeadDivider } from "@/components/home/BeadDivider";
import { EventRibbon } from "@/components/home/EventRibbon";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { ActiveIntoView } from "@/components/ActiveIntoView";
import { HubSelect } from "@/components/HubSelect";
import Image from "next/image";

type SP = Promise<{
  q?: string;
  event?: string;
  grade?: string;
  area?: string;
  category?: string;
  color?: string;
  pillar?: string;
}>;

const PILLARS = [
  { id: "all", label: "All Essentials" },
  { id: "venues", label: "Halls & Venues" },
  { id: "fashion", label: "Attire & Footwear" },
  { id: "souvenirs", label: "Custom Souvenirs" },
  { id: "equipment", label: "Event Equipment" },
  { id: "services", label: "Catering & Services" },
] as const;

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const event = EVENTS.includes(sp.event as (typeof EVENTS)[number]) ? sp.event! : "";
  const grade = ["A", "B", "C"].includes(sp.grade ?? "") ? sp.grade! : "";
  const area = AREAS.includes(sp.area as (typeof AREAS)[number]) ? sp.area! : "Ikotun";
  const category = CATEGORIES.includes(sp.category as (typeof CATEGORIES)[number]) ? sp.category! : "";
  const color = COLORS.find((c) => c.value === sp.color)?.value ?? "";
  const pillar = (["all", "venues", "fashion", "souvenirs", "equipment", "services"] as const).includes(sp.pillar as any)
    ? sp.pillar!
    : "";

  const supabase = await createClient();
  let query = supabase
    .from("items")
    .select("id,title,price,photos,grade,category,events,hub:hubs(area)")
    .eq("status", "live")
    .order("created_at", { ascending: false })
    .limit(80);

  if (category) {
    query = query.eq("category", category);
  } else if (pillar === "venues") {
    query = query.in("category", [...VENUE_CATEGORIES]);
  } else if (pillar === "equipment") {
    query = query.in("category", [...EQUIPMENT_CATEGORIES]);
  } else if (pillar === "services") {
    query = query.in("category", [...SERVICE_CATEGORIES]);
  } else if (pillar === "fashion") {
    query = query.in("category", [...FASHION_CATEGORIES]);
  } else if (pillar === "souvenirs") {
    query = query.in("category", [...SOUVENIR_CATEGORIES]);
  }

  if (event) query = query.contains("events", [event]);
  if (grade) query = query.eq("grade", grade);

  if (color) {
    const colorObj = COLORS.find((c) => c.value === color);
    const keywords = colorObj?.keywords ?? [color];
    const colorFilter = keywords
      .map((k) => `title.ilike.%${k}%,description.ilike.%${k}%`)
      .join(",");
    query = query.or(colorFilter);
  }

  if (q) {
    const safe = q.replace(/[%,()*]/g, " ");
    query = query.or(`title.ilike.%${safe}%,category.ilike.%${safe}%,description.ilike.%${safe}%`);
  }
  const { data, error } = await query;

  type Row = {
    id: string;
    title: string;
    price: number;
    photos: string[];
    grade: "A" | "B" | "C" | null;
    category: string;
    hub: { area: string } | { area: string }[] | null;
  };

  const dbItems = ((data ?? []) as Row[]).map((r) => ({
    ...r,
    hub_area: Array.isArray(r.hub) ? r.hub[0]?.area ?? null : r.hub?.area ?? null,
  }));

  const matchingDemoVenues = DEMO_VENUES.filter((v) => {
    if (pillar && pillar !== "all" && pillar !== "venues") return false;
    if (grade) return false; // demo listings have no condition grade
    if (category && v.category !== category) return false;
    if (event && !v.events.includes(event)) return false;
    if (q) {
      const needle = q.toLowerCase();
      if (!v.title.toLowerCase().includes(needle) && !(v.description ?? "").toLowerCase().includes(needle)) {
        return false;
      }
    }
    return true;
  });

  const matchingDemoSouvenirs = DEMO_SOUVENIRS.filter((s) => {
    if (pillar && pillar !== "all" && pillar !== "souvenirs") return false;
    if (grade) return false; // demo listings have no condition grade
    if (category && s.category !== category) return false;
    if (event && !s.events.includes(event)) return false;
    if (q) {
      const needle = q.toLowerCase();
      if (!s.title.toLowerCase().includes(needle) && !(s.description ?? "").toLowerCase().includes(needle)) {
        return false;
      }
    }
    return true;
  });

  const items = [...dbItems, ...matchingDemoVenues, ...matchingDemoSouvenirs]
    .sort((a, b) => Number(b.hub_area === area) - Number(a.hub_area === area));

  const link = (patch: Record<string, string>) => {
    const p = new URLSearchParams({
      ...(q && { q }),
      ...(event && { event }),
      ...(grade && { grade }),
      ...(category && { category }),
      ...(color && { color }),
      ...(pillar && { pillar }),
      area,
      ...patch,
    });
    for (const [k, v] of [...p.entries()]) if (!v) p.delete(k);
    return `/?${p.toString()}`;
  };

  const isFiltered = !!(q || event || grade || category || color || pillar);
  const secondaryFilterCount = [event, grade, color].filter(Boolean).length;
  const showColorFilter = !pillar || pillar === "all" || pillar === "fashion";
  const pillarLabel = PILLARS.find((p) => p.id === pillar)?.label;

  // The page still works from built-in demo listings when the database can't be reached,
  // so only tell shoppers about the failure when there is nothing at all to show.
  if (error) console.warn("[home] could not load items from Supabase, showing demo listings only:", error.message);

  let activeCategoryLinks: { name: string; query: string }[] = [];
  if (pillar === "venues") {
    activeCategoryLinks = [
      { name: "All Halls & Venues", query: "" },
      ...VENUE_CATEGORIES.map((c) => ({ name: c, query: c })),
    ];
  } else if (pillar === "souvenirs") {
    activeCategoryLinks = [
      { name: "All Custom Souvenirs", query: "" },
      ...SOUVENIR_CATEGORIES.map((c) => ({ name: c, query: c })),
    ];
  } else if (pillar === "equipment") {
    activeCategoryLinks = [
      { name: "All Equipment", query: "" },
      ...EQUIPMENT_CATEGORIES.map((c) => ({ name: c, query: c })),
    ];
  } else if (pillar === "services") {
    activeCategoryLinks = [
      { name: "All Catering & Services", query: "" },
      ...SERVICE_CATEGORIES.map((c) => ({ name: c, query: c })),
    ];
  } else if (pillar === "fashion") {
    activeCategoryLinks = [
      { name: "All Attire & Shoes", query: "" },
      ...FASHION_CATEGORIES.map((c) => ({ name: c, query: c })),
    ];
  } else {
    activeCategoryLinks = [
      { name: "All Collections", query: "" },
      { name: "Custom Souvenirs", query: "Thermal Tumblers & Drinkware" },
      { name: "Halls & Marquees", query: "Event Halls & Marquees" },
      { name: "Aso-ebi / Lace", query: "Aso-ebi / lace" },
      { name: "Agbada", query: "Agbada" },
      { name: "Shoes & Footwear", query: "Shoes & Footwear" },
      { name: "Coolers & Ice Chests", query: "Coolers & Ice Chests" },
      { name: "Cooking Pots & Burners", query: "Cooking Pots & Burners" },
      { name: "Party Catering & Jollof", query: "Party Catering & Jollof" },
      { name: "Chafing Dishes", query: "Chafing Dishes & Food Warmers" },
    ];
  }

  return (
    <div className={`container home ${isFiltered ? "is-filtered" : ""}`}>
      {/* Brand hero: indigo stage with beadwork texture and a Look / Venue / Feast collage */}
      {!isFiltered && (
        <section className="brand-hero">
          <img src="/logo-mark.png" alt="" className="brand-hero-crest" aria-hidden="true" />

          <div className="brand-hero-text">
            <span className="brand-hero-kicker">
              <span className="kicker-bead" aria-hidden="true" />
              Lagos’ one-stop owambe marketplace
            </span>

            <h1 className="brand-hero-heading">
              Rent the Look, the Venue &amp; the Feast for your{" "}
              <span className="gold-text">Owambe.</span>
            </h1>

            <p className="brand-hero-body">
              Book halls and marquees, rent aso-ebi, agbada and designer shoes, and hire coolers, pots and caterers, all verified and all in one place, across Ikotun, Egbeda and Igando.
            </p>

            <div className="brand-hero-actions">
              <a href="#listings" className="btn gold">
                Start planning <Icon name="arrow" size={16} stroke={2.2} />
              </a>
              <Link href="/list" className="btn on-brand-ghost">
                List your items
              </Link>
            </div>

            <div className="brand-hero-trust">
              <span><Icon name="shield" size={15} stroke={2} /> Hub inspected</span>
              <span><Icon name="lock" size={15} stroke={2} /> Paystack escrow</span>
              <span><Icon name="truck" size={15} stroke={2} /> Van &amp; bike delivery</span>
            </div>
          </div>

          <div className="brand-hero-collage" aria-label="The look, the venue and the feast">
            <figure className="collage-tile venue">
              <Image src="/images/real/venue-anambra-aisle.jpg" alt="A flower-decorated wedding aisle in Anambra State" fill sizes="(max-width: 899px) 40vw, 330px" priority />
              <figcaption>The Venue</figcaption>
            </figure>
            <figure className="collage-tile look">
              <Image src="/images/real/look-yoruba-couple-aso-oke.jpg" alt="A Yoruba bride and groom in matching blue aso-oke with gele and fila" fill sizes="(max-width: 899px) 35vw, 260px" priority />
              <figcaption>The Look</figcaption>
            </figure>
            <figure className="collage-tile feast">
              <Image src="/images/real/feast-party-jollof.jpg" alt="A tray of smoky party jollof rice" fill sizes="(max-width: 899px) 35vw, 260px" priority />
              <figcaption>The Feast</figcaption>
            </figure>
          </div>
        </section>
      )}

      {!isFiltered && <EventRibbon />}

      {/* Shop by part of the celebration */}
      {!isFiltered && (
        <section className="tiles-section reveal">
          <div className="section-head">
            <span className="hero-kicker">Everything for the big day</span>
            <h2>What are you planning?</h2>
          </div>
          <CategoryTiles />
        </section>
      )}

      {/* Feature Highlights: Bundle Builder & Referral Program */}
      {!isFiltered && (
        <section className="promo-row reveal">
          <Link href="/bundles" className="promo-card gold">
            <span className="promo-icon"><Icon name="sparkle" size={20} stroke={1.8} /></span>
            <span className="promo-text">
              <span className="promo-title">
                Outfit Bundle Builder <span className="pill ok tiny">Save 15%</span>
              </span>
              <span className="promo-sub">Pair Aso-ebi, Auto-Gele, shoes and beads as one discounted look.</span>
            </span>
            <span className="promo-arrow"><Icon name="arrow" size={18} stroke={2} /></span>
          </Link>

          <Link href="/me?tab=referrals" className="promo-card green">
            <span className="promo-icon"><Icon name="gift" size={20} stroke={1.8} /></span>
            <span className="promo-text">
              <span className="promo-title">
                Invite a friend, earn ₦500 <span className="pill ok tiny">₦500 off</span>
              </span>
              <span className="promo-sub">Friends get ₦500 off their first rental; you get ₦500 credit on your next one.</span>
            </span>
            <span className="promo-arrow"><Icon name="arrow" size={18} stroke={2} /></span>
          </Link>
        </section>
      )}

      {/* Unified Search & Filter Toolbar */}
      <div id="catalog" className="filter-toolbar">
        <ActiveIntoView rows=".pillar-nav-bar, .category-nav-bar" current={`${pillar}/${category}`} />
        <form action="/" method="get" className="search-hub-row" role="search">
          <label className="search-input-box">
            <Icon name="search" size={18} stroke={1.8} />
            <span className="sr">Search outfits, equipment or caterers</span>
            <input
              type="search"
              name="q"
              enterKeyHint="search"
              defaultValue={q}
              placeholder="Search attire, coolers, pots, caterers (e.g. 150L cooler, velvet agbada, party jollof)…"
            />
          </label>

          <div className="hub-select-box">
            <Icon name="pin" size={15} stroke={1.8} />
            <span className="sr">Hub location</span>
            <HubSelect area={area} />
          </div>

          {event && <input type="hidden" name="event" value={event} />}
          {grade && <input type="hidden" name="grade" value={grade} />}
          {category && <input type="hidden" name="category" value={category} />}
          {color && <input type="hidden" name="color" value={color} />}
          {pillar && <input type="hidden" name="pillar" value={pillar} />}

          <button type="submit" className="btn small wide-only" style={{ flex: "none" }}>
            Search
          </button>
        </form>

        {/* 3 Pillars of Owambe Essentials */}
        <div className="pillar-nav-bar" role="tablist" aria-label="Event Essentials Type">
          {PILLARS.map((p) => {
            const active = (pillar || "all") === p.id;
            return (
              <Link
                key={p.id}
                href={link({ pillar: p.id === "all" ? "" : p.id, category: "" })}
                className={`pillar-pill-btn ${active ? "active" : ""}`}
                role="tab"
                aria-selected={active}
              >
                {p.label}
              </Link>
            );
          })}
        </div>

        {/* Sub-categories for the chosen pillar */}
        {pillar && pillar !== "all" && (
          <nav className="category-nav-bar" aria-label="Collections">
            {activeCategoryLinks.map((c) => {
              const active = category === c.query || (!category && c.query === "");
              return (
                <Link
                  key={c.name}
                  href={link({ category: c.query })}
                  className={`cat-link ${active ? "active" : ""}`}
                >
                  {c.name}
                </Link>
              );
            })}
          </nav>
        )}

      </div>

      {/* Colour, event and condition filters, folded away until needed */}
      <div className="filter-fold">
        <details className="more-filters" open={secondaryFilterCount > 0}>
          <summary>
            <Icon name="sliders" size={16} stroke={1.8} />
            Filters
            {secondaryFilterCount > 0 && <span className="more-filters-count">{secondaryFilterCount}</span>}
          </summary>

          <div className="more-filters-body">
            {showColorFilter && (
              <div className="filter-group">
                <span className="color-label-tag">Aso-ebi colour</span>
                <div className="color-swatches-row" aria-label="Filter by Aso-ebi colour">
                  {COLORS.map((c) => {
                    const active = color === c.value;
                    return (
                      <Link
                        key={c.value}
                        href={link({ color: active ? "" : c.value })}
                        className={`swatch-chip ${active ? "active" : ""}`}
                        aria-pressed={active}
                        title={`Filter by ${c.name}`}
                      >
                        <span
                          className="swatch-circle"
                          style={{
                            backgroundColor: c.hex,
                            border: "border" in c && c.border ? "1px solid #D0D0CE" : undefined,
                          }}
                        />
                        <span>{c.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="filter-group">
              <span className="color-label-tag">Event</span>
              <div className="sub-filters-row" aria-label="Filter by event">
                <Link href={link({ event: "" })} className={`filter-pill ${!event ? "active" : ""}`}>
                  All events
                </Link>
                {EVENTS.map((e) => (
                  <Link key={e} href={link({ event: e })} className={`filter-pill ${event === e ? "active" : ""}`}>
                    {e}
                  </Link>
                ))}
              </div>
            </div>

            {showColorFilter && (
              <div className="filter-group">
                <span className="color-label-tag">Condition</span>
                <div className="sub-filters-row" aria-label="Filter by condition">
                  <Link href={link({ grade: "" })} className={`filter-pill ${!grade ? "active" : ""}`}>
                    Any condition
                  </Link>
                  <Link href={link({ grade: "A" })} className={`filter-pill ${grade === "A" ? "active" : ""}`}>
                    Grade A (like new)
                  </Link>
                  <Link href={link({ grade: "B" })} className={`filter-pill ${grade === "B" ? "active" : ""}`}>
                    Grade B (gently worn)
                  </Link>
                  <Link href={link({ grade: "C" })} className={`filter-pill ${grade === "C" ? "active" : ""}`}>
                    Grade C (budget)
                  </Link>
                </div>
              </div>
            )}
          </div>
        </details>
      </div>

      {/* Catalog Section Header */}
      <div id="listings" className="row between listings-head" style={{ alignItems: "baseline" }}>
        <div>
          <h2>
            {q
              ? `Results for “${q}”`
              : color
              ? `${COLORS.find((c) => c.value === color)?.name ?? color} Looks`
              : category
              ? category
              : event
              ? `For your ${event.toLowerCase()}`
              : pillarLabel && pillar !== "all"
              ? `${pillarLabel} near ${area}`
              : `Event essentials near ${area}`}
          </h2>
          <p className="small muted">
            {items.length} {items.length === 1 ? "listing" : "listings"} available for this weekend
          </p>
        </div>

        {isFiltered && (
          <Link href="/" className="small muted" style={{ textDecoration: "underline" }}>
            Reset all filters
          </Link>
        )}
      </div>

      {error && items.length === 0 && (
        <div className="empty">
          <p className="strong">We couldn’t load listings just now</p>
          <p className="small muted">Please check your connection and try again in a moment.</p>
          <Link href={link({})} className="btn small ghost" style={{ marginTop: 8 }}>
            Try again
          </Link>
        </div>
      )}

      {/* Product Grid */}
      {items.length > 0 ? (
        <div className="outfit-grid">
          {items.map((it) => (
            <ItemCard key={it.id} item={it} area={area} />
          ))}
        </div>
      ) : (
        !error && (
          <div className="empty">
            <p className="strong">Nothing matches these filters yet</p>
            <p className="small muted">
              Try a different search, another colour, or clear the filters.
            </p>
            <Link href="/" className="btn small ghost" style={{ marginTop: 8 }}>
              Clear Filters
            </Link>
          </div>
        )
      )}

      <BeadDivider />

      {/* The OwambeFit Standard (Clean 3-Step Process) */}
      <section className="standard-section reveal">
        <div className="standard-header">
          <span className="hero-kicker">How It Works</span>
          <h2>The OwambeFit standard</h2>
          <p className="muted">
            High-end traditional attire rented directly between verified wardrobe owners and party guests in Lagos.
          </p>
        </div>

        <div className="standard-grid">
          <div className="standard-step">
            <span className="step-num">01 / RESERVE</span>
            <h3>Book for your event date</h3>
            <p>
              Choose your outfit and your party date. Your 3-day rental covers pickup the day before, event day, and return the following day. Your security deposit is secured via Paystack.
            </p>
          </div>

          <div className="standard-step">
            <span className="step-num">02 / COLLECT</span>
            <h3>Pick up fresh at your local hub</h3>
            <p>
              Collect from a verified partner tailor shop or boutique in Ikotun, Egbeda, or Igando (or select safe doorstep dispatch). Every seam, zipper, and bead is audited and pressed.
            </p>
          </div>

          <div className="standard-step">
            <span className="step-num">03 / RETURN</span>
            <h3>Return without dry cleaning</h3>
            <p>
              Wear it to your event and return it to the hub on Monday. We take care of professional dry cleaning and sanitization, and your deposit is refunded automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Wardrobe Owner Callout */}
      <section className="owner-banner brand-panel reveal">
        <div>
          <span className="brand-hero-kicker">
            <span className="kicker-bead" aria-hidden="true" />
            For wardrobe owners &amp; vendors
          </span>
          <h2>Your wardrobe can <span className="gold-text">earn for you.</span></h2>
          <p>
            Have bespoke lace or velvet Agbadas hanging unworn? Earn 70% of every rental while partner tailor hubs handle intake, storage, dry cleaning, and handovers.
          </p>
        </div>

        <Link href="/list" className="btn gold">
          List an outfit (earn 70%) <Icon name="arrow" size={16} stroke={2.2} />
        </Link>
      </section>
    </div>
  );
}
