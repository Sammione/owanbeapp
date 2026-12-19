"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "@/components/Icon";

function safeNext(n: string | null) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/";
}

const DEMO_PERSONAS = [
  {
    roleTitle: "Platform Administrator & Hub Manager",
    email: "admin@owanbefit.com",
    password: "OwambeAdmin2026!",
    desc: "Inspect and approve incoming listings, handle pick-ups, and process security deposit refunds.",
    badge: "Staff Portal",
    badgeTone: "ok",
    redirectTo: "/hub",
  },
  {
    roleTitle: "Event Host & Borrower",
    email: "borrower@owanbefit.com",
    password: "OwambeBorrower2026!",
    desc: "Browse designer traditional wear, luxury footwear, event equipment, and test Paystack checkout.",
    badge: "Borrower Portal",
    badgeTone: "",
    redirectTo: "/",
  },
  {
    roleTitle: "Wardrobe Partner & Equipment Vendor",
    email: "vendor@owanbefit.com",
    password: "OwambeVendor2026!",
    desc: "List luxury attire (70%), coolers and party pots (80%), catering packages, and manage NUBAN payouts.",
    badge: "Vendor Portal",
    badgeTone: "warn",
    redirectTo: "/me?mode=lender",
  },
  {
    roleTitle: "Event Hall & Marquee Venue Manager",
    email: "hallowner@owanbefit.com",
    password: "OwambeHall2026!",
    desc: "Showcase 5 hall photos, manage dates, track direct WhatsApp tour leads, and manage ₦7,500/mo token subscription.",
    badge: "Venue Portal",
    badgeTone: "ok",
    redirectTo: "/me?mode=lender&tab=subscription",
  },
];

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [authMode, setAuthMode] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(params.get("error") ? "That sign-in link has expired. Please request a new one." : "");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  async function handlePasswordLogin(e: React.FormEvent, customEmail?: string, customPassword?: string, customNext?: string) {
    if (e) e.preventDefault();
    setError("");
    const targetEmail = (customEmail ?? email).trim();
    const targetPass = customPassword ?? password;
    const targetNext = customNext ?? next;

    if (!/^\S+@\S+\.\S+$/.test(targetEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!targetPass) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: targetEmail,
      password: targetPass,
    });
    setLoading(false);

    if (authError) {
      setError(authError.message === "Invalid login credentials" ? "Invalid email or password. Please try again." : authError.message);
      return;
    }

    router.replace(targetNext);
    router.refresh();
  }

  async function triggerDemoLogin(persona: typeof DEMO_PERSONAS[number]) {
    setError("");
    setDemoLoading(persona.email);
    setEmail(persona.email);
    setPassword(persona.password);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: persona.email,
      password: persona.password,
    });
    setDemoLoading(null);

    if (authError) {
      setError(authError.message);
      return;
    }

    router.replace(persona.redirectTo);
    router.refresh();
  }

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError("Enter a valid email address."); return; }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    setLoading(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: "email" });
    setLoading(false);
    if (error) { setError("That code didn’t work. Check it or request a new one."); return; }
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="container narrow login-page" style={{ maxWidth: 440 }}>
      {/* Standard Sign In Form */}
      <div className="stack g6" style={{ marginBottom: 8 }}>
        <h1>Sign in</h1>
        <p className="muted">Welcome back. Use your password or get a one-time code by email.</p>
      </div>

      {/* Auth Mode Toggle */}
      <div className="seg login-mode-toggle" role="group" aria-label="Sign-in method">
        <button
          type="button"
          aria-pressed={authMode === "password"}
          onClick={() => { setAuthMode("password"); setError(""); }}
        >
          Password
        </button>
        <button
          type="button"
          aria-pressed={authMode === "otp"}
          onClick={() => { setAuthMode("otp"); setError(""); }}
        >
          Email code
        </button>
      </div>

      {authMode === "password" ? (
        <form onSubmit={handlePasswordLogin} className="stack g12">
          <div className="field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              className="input"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn block" disabled={loading || !!demoLoading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      ) : !sent ? (
        <form onSubmit={sendOtp} className="stack g12">
          <div className="field">
            <label htmlFor="otp-email">Email address</label>
            <input
              id="otp-email"
              className="input"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn block" disabled={loading || !!demoLoading}>
            {loading ? "Sending…" : "Send my code"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="stack g12">
          <div className="field">
            <label htmlFor="code">Code from the email</label>
            <input
              id="code"
              className="input"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              maxLength={10}
              required
            />
            <span className="hint">We sent a sign-in code to {email}.</span>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn block" disabled={loading || !!demoLoading}>
            {loading ? "Checking…" : "Sign in"}
          </button>
          <button
            type="button"
            className="btn ghost block"
            onClick={() => { setSent(false); setCode(""); }}
          >
            Use a different email
          </button>
        </form>
      )}

      {/* Venue managers have their own portal */}
      <p className="small muted login-venue-link">
        Managing an event hall or marquee?{" "}
        <Link href="/halls/login">Go to the Venue Portal <Icon name="arrow" size={14} stroke={2.2} /></Link>
      </p>

      {/* Test accounts, folded away under the real form */}
      <details className="demo-accounts">
        <summary>
          <span>Try a test account</span>
          <span className="pill ok tiny">Instant access</span>
        </summary>
        <p className="small muted" style={{ margin: "4px 0 12px" }}>
          Sign in as any of these demo personas to explore the platform.
        </p>
        <div className="stack g8">
          {DEMO_PERSONAS.map((p) => {
            const isLoggingIn = demoLoading === p.email;
            return (
              <div key={p.email} className="demo-persona">
                <div style={{ minWidth: 0 }}>
                  <div className="row g8 wrap" style={{ alignItems: "center" }}>
                    <strong className="small">{p.roleTitle}</strong>
                    <span className={`pill tiny ${p.badgeTone}`}>{p.badge}</span>
                  </div>
                  <p className="tiny muted" style={{ margin: "4px 0 0", lineHeight: 1.45 }}>{p.desc}</p>
                </div>
                <button
                  type="button"
                  className="btn small ghost"
                  disabled={loading || !!demoLoading}
                  onClick={() => triggerDemoLogin(p)}
                >
                  {isLoggingIn ? "Signing in…" : "Sign in"}
                </button>
              </div>
            );
          })}
        </div>
      </details>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
