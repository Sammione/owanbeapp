export default function Loading() {
  return (
    <div className="container" aria-busy="true">
      <span className="sr" role="status">Loading…</span>
      <div className="item-layout-grid" aria-hidden="true">
        <div className="skeleton skeleton-photo gallery-bleed" />
        <div className="stack g16">
          <div className="skeleton" style={{ height: 28, width: "90%" }} />
          <div className="skeleton" style={{ height: 24, width: "40%" }} />
          <div className="skeleton" style={{ height: 72 }} />
          <div className="skeleton" style={{ height: 120 }} />
        </div>
      </div>
    </div>
  );
}
