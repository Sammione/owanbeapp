export default function Loading() {
  return (
    <div className="container" aria-busy="true">
      <span className="sr" role="status">Loading…</span>
      <div className="skeleton" style={{ height: 32, width: "50%" }} />
      <div className="stack g10" aria-hidden="true">
        {Array.from({ length: 4 }, (_, n) => (
          <div key={n} className="skeleton" style={{ height: 88 }} />
        ))}
      </div>
    </div>
  );
}
