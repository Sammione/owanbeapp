import React from "react";
import { Icon } from "./Icon";

/** Shows an item's photo, or a branded placeholder when there is none. */
export function Photo({
  src,
  alt,
  className = "",
  style,
  children,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <div className={`photo ${className}`} style={style}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" />
      ) : (
        <div className="ph" role="img" aria-label={`${alt} (photo coming soon)`}>
          <Icon name="crown" stroke={1.4} />
        </div>
      )}
      {children}
    </div>
  );
}
