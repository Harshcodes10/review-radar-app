import type { Metadata } from 'next';
import Acc from '@/components/Acc';
import Icon from '@/components/Icon';
import { getData } from '@/lib/sheets';
import { overview, fmtDate } from '@/lib/data';

export const metadata: Metadata = { title: 'Competitors' };

export default async function Competitors() {
  const ds = await getData();
  const ov = overview(ds);
  const companies = [...new Set(ds.watch.map(w => w.company))];
  const changes = ds.changes.filter(c => c.type !== 'Minor / noise');
  const minor = ds.changes.length - changes.length;
  return (
    <>
      <div className="toolbar">
        <span className="mono faint" style={{ fontSize: 12 }}>{ds.watch.length} pages · checked daily 08:00 · every change logged with the exact lines</span>
        <span className="spacer" />
        <a href={process.env.SHEET_ID ? `https://docs.google.com/spreadsheets/d/${process.env.SHEET_ID}/edit` : '#'} target="_blank" rel="noreferrer" className="prim"><Icon name="sheet" size={15} />Edit watchlist</a>
      </div>

      <section className={`pane rise${changes.length || ov.changedToday.length ? ' hot' : ''}`} style={{ padding: '18px 20px' }} aria-label="What changed">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}><span style={{ fontSize: 15, fontWeight: 700 }}>What changed</span><span className="lbl">Newest first</span>
          {minor > 0 && <span className="mono faint" style={{ marginLeft: 'auto', fontSize: 12 }}>{minor} minor change{minor === 1 ? '' : 's'} hidden</span>}</div>
        {changes.length === 0 && ov.changedToday.length === 0 && <div className="empty">No meaningful changes yet. When a page changes, it appears here with the exact lines.</div>}
        {changes.length === 0 && ov.changedToday.length > 0 && (
          <div style={{ marginTop: 14, display: 'flex', gap: 14 }}>
            <span className="ping" style={{ flex: '0 0 auto', marginTop: 6, width: 9, height: 9, borderRadius: '50%', background: 'var(--red)' }} />
            <div><div className="mono faint" style={{ fontSize: 12 }}>{ov.changedToday[0].checked}</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{ov.changedToday.map(w => `${w.company} ${w.page.toLowerCase()}`).join(' and ')} changed</div>
              <div className="muted" style={{ fontSize: 14, marginTop: 4, lineHeight: 1.5 }}>Detected by the watchlist. The analysed change with exact lines appears here once Competitor Watch logs it.</div></div>
          </div>)}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: changes.length ? 14 : 0 }}>
          {changes.slice(0, 12).map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 14 }}>
              <span className={i === 0 ? 'ping' : ''} style={{ flex: '0 0 auto', marginTop: 6, width: 9, height: 9, borderRadius: '50%', background: c.impact >= 6 ? 'var(--red)' : 'rgba(244,239,232,.5)' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="mono faint" style={{ fontSize: 12 }}>{c.date} · {c.type.toUpperCase()} · IMPACT {c.impact}/10</div>
                <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{c.competitor} · {c.page}</div>
                <div className="muted" style={{ fontSize: 14, marginTop: 4, lineHeight: 1.5 }}>{c.what}</div>
                {c.why && <div style={{ fontSize: 14, marginTop: 6, lineHeight: 1.5 }}><b>Why it matters.</b> <span className="muted">{c.why}</span></div>}
                {c.response && <div style={{ fontSize: 14, marginTop: 4, lineHeight: 1.5 }}><b>Response.</b> <span className="muted">{c.response}</span></div>}
                {(c.added || c.removed) && <div className="mono" style={{ marginTop: 10, borderRadius: 10, overflow: 'hidden', fontSize: 12, lineHeight: 1.7, maxWidth: 640 }}>
                  {c.removed && c.removed !== '(none)' && c.removed.split('\n').slice(0, 6).map((l, j) => <div key={'r' + j} style={{ padding: '4px 12px', background: 'rgba(255,143,126,.12)', color: '#ffc2b7' }}>− {l}</div>)}
                  {c.added && c.added !== '(none)' && c.added.split('\n').slice(0, 6).map((l, j) => <div key={'a' + j} style={{ padding: '4px 12px', background: 'rgba(134,211,154,.12)', color: '#c3ecce' }}>+ {l}</div>)}
                </div>}
                <a href={c.url} target="_blank" rel="noreferrer" className="mono faint" style={{ display: 'inline-block', marginTop: 8, fontSize: 12 }}>view page ↗</a>
              </div>
            </div>))}
        </div>
      </section>

      <section className="grid-kpi" aria-label="This week by company">
        {companies.map((c, i) => {
          const s = ov.sov.find(x => x.product.toLowerCase() === c.toLowerCase()) || { count: 0, pos: 0, neg: 0 };
          const pages = ds.watch.filter(w => w.company === c); const changed = pages.some(p => /changed/i.test(p.status)); const ours = c === 'Zapmail';
          return (
            <div key={c} className={`pane rise${changed ? ' hot' : ''}`} style={{ padding: '16px 18px', animationDelay: `${80 + i * 60}ms` }}>
              <div className={`lbl${changed ? ' red' : ''}`}>{ours ? 'Our site' : 'Competitor'}{changed ? ' · changed' : ''}</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>{c}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}><span style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-.02em' }}>{s.count}</span><span className="faint" style={{ fontSize: 13 }}>mentions · 7 days</span></div>
              <div style={{ marginTop: 10, display: 'flex', gap: 3, height: 5 }}>
                {s.pos + s.neg === 0 ? <span style={{ flex: 1, borderRadius: 6, background: 'rgba(255,255,255,.1)' }} /> : <>{s.pos > 0 && <span style={{ flex: s.pos, borderRadius: 6, background: 'rgba(134,211,154,.7)' }} />}{s.neg > 0 && <span style={{ flex: s.neg, borderRadius: 6, background: 'rgba(255,143,126,.75)' }} />}</>}
              </div>
              <div className="mono faint" style={{ marginTop: 8, fontSize: 12 }}>{s.pos} positive · {s.neg} negative</div>
            </div>);
        })}
      </section>

      <Acc title="Positioning at a glance" meta="What each tracked page says right now" open>
        <div className="pane" style={{ padding: 4, overflowX: 'auto', background: 'rgba(255,255,255,.03)' }}>
          <table className="t" style={{ minWidth: 620 }}>
            <thead><tr><th scope="col" style={{ width: '16%' }}>Company</th><th scope="col" style={{ width: '12%' }}>Page</th><th scope="col" style={{ width: '52%' }}>What the page says</th><th scope="col" style={{ width: '20%' }}>Today</th></tr></thead>
            <tbody>{ds.watch.map(w => (
              <tr key={w.url}><th scope="row" style={{ fontSize: 14, fontWeight: 700 }}><a className="cell" href={w.url} target="_blank" rel="noreferrer">{w.company}</a></th><td className="faint" style={{ fontSize: 13 }}>{w.page}</td>
                <td className="muted" style={{ fontSize: 14, lineHeight: 1.45 }}>“{w.headline}”</td>
                <td><span className={`mono${/changed/i.test(w.status) ? ' red blink' : ' faint'}`} style={{ fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase' }}>{w.status || '—'}</span></td></tr>))}</tbody>
          </table>
        </div>
      </Acc>
      <Acc title="Tracked pages" meta={`${companies.length} companies · ${ds.watch.length} pages`}>
        {ds.watch.map(w => <div key={w.url} className="row" style={{ display: 'flex', gap: 12, padding: '10px 8px', fontSize: 14, flexWrap: 'wrap' }}><span style={{ width: 110, fontWeight: 600 }}>{w.company}</span><a href={w.url} target="_blank" rel="noreferrer" className="mono muted" style={{ flex: 1, fontSize: 12 }}>{w.url.replace(/^https?:\/\/(www\.)?/, '')}</a><span className="mono faint" style={{ fontSize: 12 }}>{w.checked ? fmtDate(w.checked.slice(0, 10)) + ' ' + w.checked.slice(11, 16) : '—'}</span></div>)}
      </Acc>
    </>
  );
}
