export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="grid-kpi">{[0, 1, 2, 3].map(i => <div key={i} className="pane" style={{ height: 112, opacity: .6 }} />)}</div>
      <div className="pane" style={{ height: 260, opacity: .5 }} />
      <div className="pane" style={{ height: 200, opacity: .4 }} />
    </div>
  );
}
