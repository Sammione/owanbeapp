/** A thin gold beadwork line with a diamond in the middle, echoing the crest. */
export function BeadDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`bead-divider ${className}`} aria-hidden="true">
      <span className="bead-line" />
      <span className="bead-diamond" />
      <span className="bead-line" />
    </div>
  );
}
