import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import { getData } from '@/lib/sheets';
import { fmtDate } from '@/lib/data';

export const metadata: Metadata = { title: 'Briefs' };

export default async function Briefs() {
  const ds = await getData();
  return (
    <>
      <div className="toolbar"><span className="mono faint" style={{ fontSize: 12 }}>Daily brief 15:00 · Weekly summary Mondays 08:41 · {ds.briefs.length} saved</span></div>
      {ds.briefs.length === 0 && <div className="pane empty">No briefs yet. The first daily brief is saved here at 15:00.</div>}
      {ds.briefs.map((b, i) => {
        const weekly = /weekly/i.test(b.market);
        return (
          <details key={i} className="pane acc rise" open={i === 0} style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}>
            <summary>
              <span className="chev"><Icon name="chev" size={15} /></span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="lbl" style={{ display: 'block' }}>{weekly ? 'Weekly summary' : 'Daily brief'} · {fmtDate(b.date)}</span>
                <span style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: i === 0 ? 28 : 21, lineHeight: 1.2, marginTop: 6 }}>{b.headline}</span>
              </span>
            </summary>
            <div className="inner"><div className="muted" style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.7, borderTop: '1px solid var(--line)', paddingTop: 14 }}>{b.text}</div></div>
          </details>);
      })}
    </>
  );
}
