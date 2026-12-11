/** Line chart of relevant posts per day. Pure SVG, draws itself on load. */
export default function Chart({ days }: { days: { date: string; count: number }[] }) {
  const W = 760, H = 130, TOP = 26, max = Math.max(4, ...days.map(d => d.count));
  const pts = days.map((d, i) => [i * W / (days.length - 1), TOP + H - (d.count / max) * H] as const);
  const line = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  const peakI = days.reduce((b, d, i) => (d.count > days[b].count ? i : b), 0);
  const fmt = (d: string, full: boolean) => { const dt = new Date(d + 'T12:00:00Z'); const day = dt.getUTCDate(); return full ? `${day} ${dt.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }).toUpperCase()}` : String(day); };
  const total = days.reduce((a, d) => a + d.count, 0);
  return (
    <svg role="img" aria-label={`Relevant posts per day for the last ${days.length} days, ${total} in total, peak ${days[peakI].count}`} viewBox={`0 0 ${W} ${H + TOP + 32}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <defs><linearGradient id="fillg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f08a4b" stopOpacity=".28" /><stop offset="1" stopColor="#f08a4b" stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3].map(k => <line key={k} x1="0" x2={W} y1={TOP + H * k / 3} y2={TOP + H * k / 3} stroke="#fff" strokeOpacity=".07" />)}
      <path d={`${line} L${W} ${H + TOP} L0 ${H + TOP} Z`} fill="url(#fillg)" className="fadein" />
      <path d={line} fill="none" stroke="#f08a4b" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" className="draw" />
      {days[peakI].count > 0 && <g className="pop" style={{ transformOrigin: `${pts[peakI][0]}px ${pts[peakI][1]}px` }}>
        <circle cx={pts[peakI][0]} cy={pts[peakI][1]} r="5" fill="#f08a4b" stroke="#2a201c" strokeWidth="2" />
        <text x={pts[peakI][0]} y={pts[peakI][1] - 12} textAnchor="middle" fontFamily="var(--font-geist-mono), monospace" fontSize="11" fill="#f4efe8">{days[peakI].count}</text></g>}
      {days.map((d, i) => <text key={d.date} x={Math.min(Math.max(pts[i][0], 22), W - 26)} y={H + TOP + 26} textAnchor="middle" fontFamily="var(--font-geist-mono), monospace" fontSize="11" letterSpacing="1.5" fill="rgba(244,239,232,.5)">{fmt(d.date, i === 0 || i === days.length - 1)}</text>)}
    </svg>
  );
}
