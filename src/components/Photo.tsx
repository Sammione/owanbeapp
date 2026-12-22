"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Icon } from "./Icon";

/** Shows an item's photo, or a branded placeholder when there is none. */
export function Photo({
  src,
  alt,
  className = "",
  style,
  sizes = "(max-width: 819px) 50vw, 300px",
  priority = false,
  children,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  /** How wide the photo is on screen, so phones download a small copy. */
  sizes?: string;
  priority?: boolean;
  children?: React.ReactNode;
}) {
  // 0: resized copy, 1: the original file, 2: neither would load.
  const [tries, setTries] = useState(0);
  const [shownSrc, setShownSrc] = useState(src);
  if (src !== shownSrc) {
    setShownSrc(src);
    setTries(0);
  }

  return (
    <div className={`photo ${className}`} style={style}>
      {src && tries < 2 ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={tries === 1}
          onError={() => setTries((n) => n + 1)}
        />
      ) : (
        <div className="ph" role="img" aria-label={`${alt} (photo coming soon)`}>
          <Icon name="crown" stroke={1.4} />
        </div>
      )}
      {children}
    </div>
  );
}
