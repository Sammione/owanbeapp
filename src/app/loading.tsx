/** Grey shapes in place of the page while it loads, so a tap gets an answer straight away. */
export default function Loading() {
  return (
    <div className="container" aria-busy="true">
      <span className="sr" role="status">Loading…</span>
      <div className="skeleton" style={{ height: 28, width: "60%" }} />
      <div className="outfit-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, n) => (
          <div key={n} className="stack g8">
            <div className="skeleton skeleton-photo" />
            <div className="skeleton" style={{ height: 14, width: "85%" }} />
            <div className="skeleton" style={{ height: 14, width: "45%" }} />
          </div>
        ))}
      </div>
    </div>
  );
}
