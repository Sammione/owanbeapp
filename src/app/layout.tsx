import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import "./phone.css";
import { Suspense } from "react";
import { BottomNav, TopLinks } from "@/components/NavLinks";
import { getUserAndProfile } from "@/lib/auth";
import { CartProvider } from "@/context/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import { CartButton } from "@/components/CartButton";
import { SupportWidget } from "@/components/SupportWidget";
import { ReferralBanner } from "@/components/ReferralBanner";
import { FooterGate } from "@/components/FooterGate";
import { KeyboardWatcher } from "@/components/KeyboardWatcher";
import { SupportButton } from "@/components/SupportButton";

export const metadata: Metadata = {
  title: "OwambeFit – Attire, Venues & Event Essentials for your Owambe | Lagos",
  description:
    "Rent bespoke Aso-ebi, Agbada, pre-tied Gele, and royal coral beads across Ikotun, Egbeda, and Igando. Inspected and dry-cleaned at neighborhood hubs.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0c1a" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getUserAndProfile();
  const staff = !!profile && ["hub", "admin"].includes(profile.role);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body>
        <CartProvider>
          <ReferralBanner />
          <div className="shell">
            <header className="topbar">
              <Link href="/" className="brand-logo" aria-label="OwambeFit Home">
                <Image
                  src="/logo-mark.png"
                  alt=""
                  width={40}
                  height={40}
                  className="brand-logo-img"
                  priority
                />
                <span className="brand-name">OwambeFit</span>
              </Link>

              <TopLinks signedIn={!!user} staff={staff} />

              <div className="row g4" style={{ alignItems: "center" }} data-mobile-only>
                <SupportButton />
                <CartButton />
                {!user ? (
                  <Link href="/login" className="btn small ghost header-signin">
                    Sign in
                  </Link>
                ) : staff ? (
                  // Staff have Hub in the bottom bar where everyone else has Account.
                  <Link href="/me?tab=profile" className="btn small ghost header-signin">
                    Account
                  </Link>
                ) : null}
              </div>
            </header>

            <main id="main-content">{children}</main>

          <FooterGate>
            <div className="footer-top">
              <div className="footer-brand">
                <Link href="/" className="footer-logo-link" aria-label="OwambeFit Home">
                  <Image
                    src="/logo.png"
                    alt="OwambeFit"
                    width={80}
                    height={80}
                    className="footer-logo-img"
                  />
                </Link>
                <p className="footer-tagline">
                  Lagos’ one-stop marketplace for your owambe: traditional attire, event halls, party equipment, caterers and custom souvenirs. Every rental is inspected and cleaned at a partner hub.
                </p>
                <p className="small muted">
                  Partner Hubs: Ikotun Roundabout · Akowonjo Road, Egbeda · LASU-Iba Road, Igando
                </p>
              </div>

              <div className="footer-cols">
                <div className="footer-col wide-only">
                  <h4>Attire & Footwear</h4>
                  <Link href="/?pillar=fashion&category=Aso-ebi+%2F+lace">Aso-ebi & Lace</Link>
                  <Link href="/?pillar=fashion&category=Agbada">Regal Agbada</Link>
                  <Link href="/?pillar=fashion&category=Shoes+%26+Footwear">Shoes & Footwear</Link>
                  <Link href="/?pillar=fashion&category=Gele">Auto-Gele & Beads</Link>
                </div>
                <div className="footer-col wide-only">
                  <h4>Equipment & Catering</h4>
                  <Link href="/?pillar=equipment&category=Coolers+%26+Ice+Chests">Coolers & Ice Chests</Link>
                  <Link href="/?pillar=equipment&category=Cooking+Pots+%26+Burners">Cast-Iron Party Pots</Link>
                  <Link href="/?pillar=services&category=Party+Catering+%26+Jollof">Party Catering & Jollof</Link>
                  <Link href="/?pillar=equipment&category=Chafing+Dishes+%26+Food+Warmers">Chafing Dishes</Link>
                  <Link href="/?pillar=souvenirs">Custom Souvenirs</Link>
                </div>
                <div className="footer-col">
                  <h4>Partners & Vendors</h4>
                  <Link href="/list">List Attire or Shoes (70%)</Link>
                  <Link href="/list">List Coolers & Pots (80%)</Link>
                  <Link href="/halls/login">Venue Partner Portal (Login)</Link>
                  <Link href="/vendors/register">Hall & Vendor Registration</Link>
                  <Link href="/me?mode=lender&tab=bank">Payout Bank Setup</Link>
                </div>
                <div className="footer-col">
                  <h4>Platform & Story</h4>
                  <Link href="/about">About Us & Founders</Link>
                  <Link href="/credits">Photo credits</Link>
                  <p className="small muted">Hub Quality & Hygiene Audit</p>
                  <p className="small muted">Heavy-Duty Van Delivery</p>
                  <p className="small muted">Paystack Escrow Protection</p>
                  <p className="small muted">100% Anonymous Transactions</p>
                </div>
              </div>
            </div>

            <div className="footer-bottom">
              <span className="copyright">
                © {new Date().getFullYear()} OwambeFit. Lagos, Nigeria.
              </span>
              <span className="paystack-badge">
                Payments & Automated Refunds powered by Paystack
              </span>
            </div>
          </FooterGate>
        </div>

          <Suspense>
            <BottomNav staff={staff} />
          </Suspense>
          <KeyboardWatcher />
          <CartDrawer />
          <SupportWidget />
        </CartProvider>
      </body>
    </html>
  );
}
