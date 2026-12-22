"use client";
import Link from "next/link";
import { useEffect } from "react";

export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container narrow">
      <div className="empty">
        <strong>This page didn’t load</strong>
        <p className="muted">Please check your connection and try again in a moment.</p>
        <button type="button" className="btn" onClick={reset}>Try again</button>
        <Link href="/" className="btn small ghost">Go to Explore</Link>
      </div>
    </div>
  );
}
