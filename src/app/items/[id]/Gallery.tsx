"use client";
import { useRef, useState } from "react";
import { Photo } from "@/components/Photo";

/** Swipe through the photos on a phone, or use the thumbnails. */
export function Gallery({ photos, title }: { photos: string[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  function show(n: number) {
    const el = track.current;
    el?.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setI(n);
  }

  function onScroll() {
    const el = track.current;
    if (el && el.clientWidth) setI(Math.round(el.scrollLeft / el.clientWidth));
  }

  return (
    <div className="gallery">
      <div className="gallery-stage">
        <div className="gallery-track" ref={track} onScroll={onScroll}>
          {(photos.length ? photos : [""]).map((p, n) => (
            <Photo
              key={`${p}-${n}`}
              src={p}
              alt={`${title}, photo ${n + 1}`}
              sizes="(max-width: 859px) 100vw, 620px"
              priority={n === 0}
            />
          ))}
        </div>
        {photos.length > 1 && (
          <span className="gallery-count" aria-hidden="true">
            {i + 1} / {photos.length}
          </span>
        )}
      </div>
      {photos.length > 1 && (
        <div className="thumbs" role="group" aria-label="Photos">
          {photos.map((p, n) => (
            <button type="button" key={p} aria-pressed={n === i} aria-label={`Show photo ${n + 1}`} onClick={() => show(n)}>
              <Photo src={p} alt="" sizes="72px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
