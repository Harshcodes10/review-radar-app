import Link from 'next/link';
import type { Metadata } from 'next';
import Acc from '@/components/Acc';
import { getData } from '@/lib/sheets';
import { reviewStats, fmtDate, PRODUCTS } from '@/lib/data';

export const metadata: Metadata = { title: 'Reviews' };

export default async function Reviews({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const sp = await searchParams;
  const product = (PRODUCTS as readonly string[]).includes(sp.product || '') ? sp.product! : 'Zapmail';
  const ds = await getData();
  const stats = reviewStats(ds);
  const st = stats.find(s => s.product === product)!;
  const neg = ds.reviews.filter(r => r.product === product && (r.sentiment === 'Negative' || r.rating <= 2)).sort((a, b) => b.date.localeCompare(a.date));
  const recent = ds.reviews.filter(r => r.product === product).sort((a, b) => b.date.localeCompare(a.date));
  const themeMax = Math.max(1, ...st.themes.map(t => t[1]));
  return (
    <>
      <div className="toolbar">
        <div className="pane seg" aria-label="Product">{PRODUCTS.map(p => <Link key={p} href={`/reviews?product=${p}`} className={`btn${product === p ? ' on' : ' ghost'}`}>{p}</Link>)}</div>
        <span className="spacer" /><span className="mono faint" style={{ fontSize: 12 }}>Trustpilot and G2 · paraphrased</span>
      </div>
      <section className="grid-kpi" aria-label="Review scorecard">
        {stats.map((s, i) => (
          <Link key={s.product} href={`/reviews?product=${s.product}`} className={`pane rise${s.product === product ? ' hot' : ''}`} style={{ padding: '16px 18px', textDecoration: 'none', animationDelay: `${i * 60}ms`, background: s.product === product ? 'rgba(255,255,255,.08)' : undefined }}>
            <div className="lbl">{s.product}{s.product === 'Zapmail' ? ' · ours' : ''}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 10 }}><span style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-.02em' }}>{s.avg ? s.avg.toFixed(2) : '—'}</span><span className="faint" style={{ fontSize: 13 }}>/ 5 · {s.total} reviews</span></div>
            <div className={s.negShare >= 25 ? 'red' : s.negShare >= 10 ? 'muted' : 'green'} style={{ fontSize: 13, marginTop: 4 }}>{s.negShare}% negative in the last 12 months</div>
          </Link>))}
      </section>
      <div className="split">
        <section className="wide pane rise" style={{ padding: '16px 12px 10px' }} aria-label="Latest negative reviews">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 6px' }}><span style={{ fontSize: 15, fontWeight: 700 }}>What unhappy customers say</span><span className="count">{neg.length}</span></div>
          {neg.length === 0 && <div className="empty">No negative reviews for {product}.</div>}
          {neg.slice(0, 8).map(r => (
            <a key={r.id} href={r.reviewLink || r.profileLink || '#'} target="_blank" rel="noreferrer" className="row" style={{ display: 'flex', gap: 14, padding: '12px 8px', textDecoration: 'none' }}>
              <span className="score hot" style={{ alignSelf: 'flex-start' }}>{r.rating}★</span>
              <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{r.postedBy || `${r.source} reviewer`}{r.details && !/not captured/i.test(r.details) && <span className="faint" style={{ fontWeight: 400 }}> · {r.details}</span>}</span>
                <span className="muted" style={{ display: 'block', fontSize: 14, lineHeight: 1.5, marginTop: 3 }}>{r.summary || r.text}</span></span>
              <span className="mono faint" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{r.theme}<br />{fmtDate(r.date)}</span>
            </a>))}
        </section>
        <section className="narrow pane rise" style={{ padding: 20, animationDelay: '100ms' }} aria-label="Complaint themes">
          <div className="lbl">Complaint themes · 12 months</div>
          {st.themes.length === 0 && <div className="faint" style={{ fontSize: 13, marginTop: 12 }}>No negative reviews in the last 12 months.</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
            {st.themes.slice(0, 7).map(([t, n]) => (
              <div key={t}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{t}</span><span className="mono muted" style={{ fontSize: 12 }}>{n}</span></div>
                <div style={{ marginTop: 6, height: 6, borderRadius: 6, background: 'rgba(255,255,255,.08)' }}><div style={{ width: `${(n / themeMax) * 100}%`, height: 6, borderRadius: 6, background: 'rgba(255,143,126,.75)' }} /></div></div>))}
          </div>
        </section>
      </div>
      <Acc title="All reviews" meta={`${recent.length} for ${product}, newest first`}>
        {recent.slice(0, 60).map(r => (
          <a key={r.id} href={r.reviewLink || r.profileLink || '#'} target="_blank" rel="noreferrer" className="row" style={{ display: 'flex', gap: 12, padding: '10px 8px', fontSize: 14, textDecoration: 'none', flexWrap: 'wrap' }}>
            <span className={`mono ${r.rating <= 2 ? 'red' : r.rating >= 4 ? 'green' : 'muted'}`} style={{ width: 34 }}>{r.rating}★</span>
            <span style={{ width: 150, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.postedBy || `${r.source} reviewer`}</span>
            <span className="muted" style={{ flex: '1 1 300px', minWidth: 0 }}>{r.summary || r.text}</span>
            <span className="mono faint" style={{ fontSize: 12 }}>{fmtDate(r.date)}</span>
          </a>))}
      </Acc>
    </>
  );
}
