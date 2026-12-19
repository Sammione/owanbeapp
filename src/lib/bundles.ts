/**
 * Outfit Bundle Builder ("Complete the Look")
 * Pair Aso-ebi + Gele + Shoes + Beads as a discounted bundle (15% OFF)
 */

export const BUNDLE_DISCOUNT_PERCENT = 15;

export type BundleSlot = "attire" | "gele" | "beads" | "shoes";

export type BundleItem = {
  id: string;
  title: string;
  category: string;
  price: number;
  deposit: number;
  photos: string[];
  size_label?: string | null;
  slot: BundleSlot;
};

export type CuratedBundlePreset = {
  id: string;
  title: string;
  subtitle: string;
  gender: "women" | "men";
  event: string;
  tag: string;
  items: {
    attire: BundleItem;
    gele: BundleItem;
    beads: BundleItem;
    shoes: BundleItem;
  };
};

/**
 * Calculate total price, bundle discount, and savings
 */
export function calculateBundlePricing(items: { price: number; deposit: number }[]) {
  const originalRentalTotal = items.reduce((sum, it) => sum + (it.price || 0), 0);
  const totalDeposit = items.reduce((sum, it) => sum + (it.deposit || 0), 0);

  // 15% discount applies when 2 or more complementary items are bundled
  const isEligible = items.length >= 2;
  const discountNaira = isEligible
    ? Math.round((originalRentalTotal * BUNDLE_DISCOUNT_PERCENT) / 100)
    : 0;
  const discountedRentalTotal = originalRentalTotal - discountNaira;
  const grandBundleTotal = discountedRentalTotal + totalDeposit;

  return {
    itemCount: items.length,
    originalRentalTotal,
    discountNaira,
    discountedRentalTotal,
    totalDeposit,
    grandBundleTotal,
    discountPercent: isEligible ? BUNDLE_DISCOUNT_PERCENT : 0,
    savingsText: `Save ₦${discountNaira.toLocaleString()} (${BUNDLE_DISCOUNT_PERCENT}% Bundle Discount)`,
  };
}

/**
 * Check whether a set of items in a cart forms an outfit bundle
 */
export function checkCartBundleEligibility(cartCategories: string[]): {
  isBundle: boolean;
  matchingCount: number;
  discountNaira: number;
} {
  const FASHION_SLOTS = [
    "Aso-ebi / lace",
    "Agbada",
    "Gele",
    "Beads & jewelry",
    "Shoes & Footwear",
    "Ankara",
  ];

  const matched = cartCategories.filter((cat) => FASHION_SLOTS.includes(cat));
  const uniqueCategories = new Set(matched);

  // Eligible if at least 2 distinct fashion categories (e.g. Attire + Gele, or Attire + Shoes + Beads)
  const isBundle = uniqueCategories.size >= 2;
  return {
    isBundle,
    matchingCount: matched.length,
    discountNaira: isBundle ? BUNDLE_DISCOUNT_PERCENT : 0,
  };
}

// Curated Showcase Bundles for the Bundle Builder Page.
// Photos are real (Wikimedia Commons, credited on /credits); names and colours match the photos.
export const CURATED_BUNDLES: CuratedBundlePreset[] = [
  {
    id: "bundle-royal-emerald",
    title: "The Royal Coral Matron Look",
    subtitle: "Red George Wrapper & Lace Blouse + White Pleated Gele + Coral Bead Necklace Set + Red Point-Toe Heels",
    gender: "women",
    event: "Wedding / Aso-ebi",
    tag: "Most Popular Women's Bundle",
    items: {
      attire: {
        id: "attire-emerald",
        title: "Red George Wrapper & White Lace Blouse Set",
        category: "Aso-ebi / lace",
        price: 18000,
        deposit: 20000,
        photos: ["/images/real/bundle-red-george-wrapper.jpg"],
        size_label: "L (Bust 38-40″)",
        slot: "attire",
      },
      gele: {
        id: "gele-champagne",
        title: "White Pleated Auto-Gele",
        category: "Gele",
        price: 10000,
        deposit: 8000,
        photos: ["/images/real/bundle-white-gele.jpg"],
        size_label: "Adjustable Velcro",
        slot: "gele",
      },
      beads: {
        id: "beads-coral",
        title: "Royal Coral Bead Necklace Set",
        category: "Beads & jewelry",
        price: 15000,
        deposit: 15000,
        photos: ["/images/real/bundle-coral-necklace-set.jpg"],
        size_label: "Multi-strand Princess Length",
        slot: "beads",
      },
      shoes: {
        id: "shoes-bridal",
        title: "Red Point-Toe Stiletto Heels",
        category: "Shoes & Footwear",
        price: 18000,
        deposit: 25000,
        photos: ["/images/real/bundle-red-heels.jpg"],
        size_label: "EU 38 (UK 5)",
        slot: "shoes",
      },
    },
  },
  {
    id: "bundle-regal-navy-agbada",
    title: "The Regal Sky-Blue Agbada Ensemble",
    subtitle: "Sky-Blue 3-Piece Agbada + Embroidered Velvet Fila + Coral Bead Necklace & Bracelet + Tan Leather Loafers",
    gender: "men",
    event: "Wedding / Coronation",
    tag: "High-Caliber Men's Bundle",
    items: {
      attire: {
        id: "attire-agbada-navy",
        title: "Sky-Blue 3-Piece Agbada Set",
        category: "Agbada",
        price: 25000,
        deposit: 25000,
        photos: ["/images/real/bundle-sky-blue-agbada.jpg"],
        size_label: "XL (Chest 44-46″)",
        slot: "attire",
      },
      gele: {
        id: "cap-velvet-fila",
        title: "Embroidered Gold Velvet Fila Cap",
        category: "Gele",
        price: 6000,
        deposit: 5000,
        photos: ["/images/real/bundle-velvet-fila-caps.jpg"],
        size_label: "Size 22.5″",
        slot: "gele",
      },
      beads: {
        id: "beads-chief-coral",
        title: "Coral Bead Necklace & Bracelet",
        category: "Beads & jewelry",
        price: 12000,
        deposit: 15000,
        photos: ["/images/real/bundle-coral-necklace-bracelet.jpg"],
        size_label: "Heavy Gauge Coral",
        slot: "beads",
      },
      shoes: {
        id: "shoes-navy-loafers",
        title: "Tan Leather Loafers",
        category: "Shoes & Footwear",
        price: 22000,
        deposit: 25000,
        photos: ["/images/real/bundle-brown-loafers.jpg"],
        size_label: "EU 44 (UK 10)",
        slot: "shoes",
      },
    },
  },
];
