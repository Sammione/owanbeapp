"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Icon } from "@/components/Icon";
import { useCart } from "@/context/CartContext";
import { naira } from "@/lib/format";
import { CURATED_BUNDLES, calculateBundlePricing, type BundleItem, type CuratedBundlePreset } from "@/lib/bundles";

export default function BundlesPage() {
  const { addMultipleItems } = useCart();
  const [selectedPresetId, setSelectedPresetId] = useState<string>("bundle-royal-emerald");
  const [activePreset, setActivePreset] = useState<CuratedBundlePreset>(CURATED_BUNDLES[0]);
  const [selectedSlots, setSelectedSlots] = useState<Record<string, boolean>>({
    attire: true,
    gele: true,
    beads: true,
    shoes: true,
  });
  const [added, setAdded] = useState(false);

  function handleSelectPreset(preset: CuratedBundlePreset) {
    setSelectedPresetId(preset.id);
    setActivePreset(preset);
    setSelectedSlots({ attire: true, gele: true, beads: true, shoes: true });
  }

  function toggleSlot(slot: string) {
    setSelectedSlots((prev) => ({ ...prev, [slot]: !prev[slot] }));
  }

  const selectedItems: BundleItem[] = [
    selectedSlots.attire ? activePreset.items.attire : null,
    selectedSlots.gele ? activePreset.items.gele : null,
    selectedSlots.beads ? activePreset.items.beads : null,
    selectedSlots.shoes ? activePreset.items.shoes : null,
  ].filter((x): x is BundleItem => x !== null);

  const pricing = calculateBundlePricing(selectedItems);

  function handleAddBundle() {
    addMultipleItems(
      selectedItems.map((it) => ({
        id: it.id,
        title: it.title,
        price: it.price,
        deposit: it.deposit,
        category: it.category,
        photos: it.photos,
        size_label: it.size_label,
        quantity: 1,
      }))
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="container">
      {/* Brand header: indigo stage with the preset looks */}
      <section className="bundle-hero brand-panel">
        <img src="/logo-mark.png" alt="" className="brand-hero-crest" aria-hidden="true" />
        <Link href="/" className="bundle-back" aria-label="Back to explore">
          <Icon name="back" size={18} stroke={2} />
        </Link>

        <span className="brand-hero-kicker">
          <span className="kicker-bead" aria-hidden="true" />
          Complete the look · save 15%
        </span>
        <h1 className="bundle-hero-title">
          One look, <span className="gold-text">head to toe.</span>
        </h1>
        <p className="bundle-hero-body">
          No more mismatched colours or last-minute shoe hunting. Pair your aso-ebi or agbada with a matching gele or fila, coral beads and shoes, and get 15% off the whole look.
        </p>

        <div className="bundle-presets" role="group" aria-label="Choose a look">
          {CURATED_BUNDLES.map((bundle) => {
            const isSelected = selectedPresetId === bundle.id;
            return (
              <button
                key={bundle.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectPreset(bundle)}
                className="bundle-preset"
              >
                <Icon name="crown" size={16} stroke={1.8} />
                {bundle.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Bundle Showcase Grid */}
      <div className="bundle-grid">
        {/* Left Column: 4 Bundle Slots */}
        <div className="stack g12">
          <div className="row between" style={{ alignItems: "baseline", marginBottom: 4 }}>
            <h2 style={{ fontSize: "1.35rem", margin: 0 }}>The four pieces</h2>
            <span className="tiny muted">Tap a piece to add or remove it</span>
          </div>

          {[
            { key: "attire", label: "1. Traditional Attire", item: activePreset.items.attire },
            { key: "gele", label: activePreset.gender === "women" ? "2. Auto-Gele & Headtie" : "2. Embroidered Velvet Fila", item: activePreset.items.gele },
            { key: "beads", label: "3. Royal Coral Beads & Jewelry", item: activePreset.items.beads },
            { key: "shoes", label: activePreset.gender === "women" ? "4. Heels & Footwear" : "4. Loafers & Footwear", item: activePreset.items.shoes },
          ].map(({ key, label, item }) => {
            const isChecked = selectedSlots[key];
            return (
              <div
                key={key}
                onClick={() => toggleSlot(key)}
                className={`bundle-slot ${isChecked ? "on" : ""}`}
              >
                <div className="row between" style={{ alignItems: "center" }}>
                  <div className="row g12" style={{ alignItems: "center", flex: 1, minWidth: 0 }}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      aria-label={`Toggle ${item.title}`}
                      style={{ width: 18, height: 18, accentColor: "var(--accent-gold)" }}
                    />
                    <Photo
                      sizes="72px"
                      src={item.photos?.[0]}
                      alt={item.title}
                      className="cart-item-thumb"
                      style={{ width: 64, height: 64, borderRadius: 10 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span className="tiny-label" style={{ color: "var(--accent-gold)", display: "block" }}>
                        {label}
                      </span>
                      <strong className="small" style={{ display: "block", marginTop: 2 }}>
                        {item.title}
                      </strong>
                      <span className="tiny muted">
                        {item.size_label || item.category}
                      </span>
                    </div>
                  </div>
                  <div className="bundle-slot-price">
                    <strong style={{ fontSize: "1rem" }}>{naira(item.price)}</strong>
                    <span className="tiny muted" style={{ display: "block" }}>+{naira(item.deposit)} dep.</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Pricing & 1-Click Booking */}
        <div
          className="sticky-summary brand-panel bundle-summary"
        >
          <div className="row between" style={{ alignItems: "center", marginBottom: 8 }}>
            <span className="pill" style={{ fontSize: "0.75rem", background: "rgba(245, 165, 36, 0.16)", color: "var(--brand-gold-light)" }}>
              {activePreset.tag}
            </span>
            <span className="tiny" style={{ color: "rgba(255,255,255,0.7)" }}>
              {selectedItems.length} of 4 pieces selected
            </span>
          </div>

          <h3 style={{ fontSize: "1.3rem", margin: "8px 0 4px", color: "#ffffff" }}>
            {activePreset.title}
          </h3>
          <p className="tiny" style={{ color: "rgba(255,255,255,0.7)", margin: "0 0 16px", lineHeight: 1.5 }}>
            {activePreset.subtitle}
          </p>

          <div className="hr" style={{ borderColor: "rgba(255,255,255,0.15)", margin: "14px 0" }} />

          <div className="stack g8" style={{ fontSize: "0.9rem" }}>
            <div className="line" style={{ color: "rgba(255,255,255,0.8)" }}>
              <span>Renting each piece separately</span>
              <span style={{ textDecoration: "line-through" }}>{naira(pricing.originalRentalTotal)}</span>
            </div>

            {pricing.discountNaira > 0 && (
              <div className="line" style={{ color: "#4ADE80", fontWeight: 700 }}>
                <span>Complete-the-look discount (15%)</span>
                <span>-{naira(pricing.discountNaira)}</span>
              </div>
            )}

            <div className="line" style={{ color: "rgba(255,255,255,0.8)" }}>
              <span>Refundable deposit (100% back)</span>
              <span>{naira(pricing.totalDeposit)}</span>
            </div>

            <div className="hr" style={{ borderColor: "rgba(255,255,255,0.15)", margin: "8px 0" }} />

            <div className="line" style={{ fontSize: "1.15rem", color: "#ffffff" }}>
              <strong>Total due now</strong>
              <strong className="gold-text" style={{ fontSize: "1.6rem", fontFamily: "var(--font-serif)" }}>{naira(pricing.grandBundleTotal)}</strong>
            </div>
          </div>

          <div style={{ marginTop: 20 }}>
            <button
              type="button"
              onClick={handleAddBundle}
              className={`btn gold block ${added ? "celebrate" : ""}`}
              disabled={selectedItems.length === 0}
              style={{ height: 52, fontSize: "1rem" }}
            >
              {added ? (
                <><Icon name="check" size={18} stroke={2.4} /> Added to basket</>
              ) : (
                <>Add look to basket ({selectedItems.length} {selectedItems.length === 1 ? "piece" : "pieces"}) <Icon name="arrow" size={18} stroke={2.2} /></>
              )}
            </button>
            <span
              className="tiny"
              style={{
                display: "block",
                textAlign: "center",
                marginTop: 8,
                color: "rgba(255,255,255,0.65)",
              }}
            >
              Instant reservation · Pre-sanitized and ready for your celebration
            </span>
          </div>

          <div className="stack g6" style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.15)" }}>
            <div className="row g6 tiny" style={{ color: "rgba(255,255,255,0.8)" }}>
              <span style={{ color: "#4ADE80", display: "inline-flex" }}><Icon name="check" size={14} stroke={2.4} /></span>
              <span>All 4 elements color-matched by professional owambe stylists</span>
            </div>
            <div className="row g6 tiny" style={{ color: "rgba(255,255,255,0.8)" }}>
              <span style={{ color: "#4ADE80", display: "inline-flex" }}><Icon name="check" size={14} stroke={2.4} /></span>
              <span>Hospital-grade dry cleaned &amp; boxed together</span>
            </div>
            <div className="row g6 tiny" style={{ color: "rgba(255,255,255,0.8)" }}>
              <span style={{ color: "#4ADE80", display: "inline-flex" }}><Icon name="check" size={14} stroke={2.4} /></span>
              <span>Consolidated single delivery fee across all 4 items</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
