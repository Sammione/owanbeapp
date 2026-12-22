"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Icon } from "./Icon";
import { CartButton } from "./CartButton";

export function TopLinks({ signedIn, staff }: { signedIn: boolean; staff: boolean }) {
  const path = usePathname();
  const on = (p: string) => (p === "/" ? path === "/" : path.startsWith(p));
  return (
    <nav className="toplinks" aria-label="Main">
      <Link href="/" className={on("/") ? "active" : ""}>Explore</Link>
      <Link href="/bundles" className={on("/bundles") ? "active" : ""}>
        Bundles <span className="nav-badge">−15%</span>
      </Link>
      <Link href="/about" className={on("/about") ? "active" : ""}>About Us</Link>
      <Link href="/me" className={on("/me") ? "active" : ""}>My account</Link>
      {staff && <Link href="/hub" className={on("/hub") ? "active" : ""}>Hub</Link>}
      <CartButton />
      <Link href="/list" className="btn small">List an item</Link>
      {!signedIn ? (
        <Link href="/login" className={on("/login") ? "active" : ""}>Sign in</Link>
      ) : (
        <form action="/auth/signout" method="post" style={{ display: "inline-flex", margin: 0, padding: 0 }}>
          <button type="submit">
            Sign out
          </button>
        </form>
      )}
    </nav>
  );
}

export function BottomNav({ staff }: { staff: boolean }) {
  const path = usePathname();
  const params = useSearchParams();
  const onMe = path === "/me";
  const tab = params.get("tab") ?? (params.get("mode") === "lender" ? "listings" : "rentals");
  const items = [
    { href: "/", label: "Explore", icon: "explore", active: path === "/" || path.startsWith("/items") || path.startsWith("/bundles") },
    { href: "/me?mode=renter&tab=saved", label: "Saved", icon: "heart", active: onMe && tab === "saved" },
    { href: "/list", label: "List", icon: "plus", plus: true, active: path.startsWith("/list") },
    { href: "/me?mode=renter&tab=rentals", label: "Rentals", icon: "cal", active: (onMe && tab === "rentals") || path.startsWith("/bookings") },
    staff
      ? { href: "/hub", label: "Hub", icon: "hub", active: path.startsWith("/hub") }
      : { href: "/me?mode=renter&tab=profile", label: "Account", icon: "user", active: (onMe && tab !== "saved" && tab !== "rentals") || path === "/login" },
  ];
  return (
    <nav className="bottomnav" aria-label="Main">
      {items.map((it) =>
        it.plus ? (
          <Link
            key={it.href}
            href={it.href}
            className={`plus ${it.active ? "active" : ""}`}
            aria-label="List an outfit or shoes"
            aria-current={it.active ? "page" : undefined}
          >
            <span className="plus-disc">
              <Icon name="plus" size={22} stroke={2.4} />
            </span>
            {it.label}
          </Link>
        ) : (
          <Link key={it.href} href={it.href} className={it.active ? "active" : ""} aria-current={it.active ? "page" : undefined}>
            <Icon name={it.icon} size={22} filled={it.active && it.icon === "heart"} />
            {it.label}
          </Link>
        )
      )}
    </nav>
  );
}

