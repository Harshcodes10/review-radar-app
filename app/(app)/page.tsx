import Link from 'next/link';
import Icon from '@/components/Icon';
import Acc from '@/components/Acc';
import Chart from '@/components/Chart';
import { CopyButton } from '@/components/LeadActions';
import { getData } from '@/lib/sheets';
import { overview, handle, daysAgo, fmtDate, SCHEDULE, nextXRun } from '@/lib/data';

export default async function Overview() {
  const ds = await getData();
  const ov = overview(ds);
  const top = ov.hot[0];
  const peak = ov.days.reduce((b, d) => (d.count > b.count ? d : b), ov.days[0]);
  const actions = [
    ...ov.hot.slice(0, 2).map(l => ({ id: l.id, hot: true, verb: 'Reply to', who: handle(l), text: l.snippet, meta: `score ${l.score}${daysAgo(l.date) ? ` · ${daysAgo(l.date)}d waiting` : ''}` })),
    ...ov.reputation.slice(0, 1).map(l => ({ id: l.id, hot: true, verb: 'Support', who: handle(l), text: l.snippet, meta: `score ${l.score} · support` })),
    ...ov.warm.slice(0, 1).map(l => ({ id: l.id, hot: false, verb: 'Follow up', who: handle(l), text: l.snippet, meta: `score ${l.score}` }))
  ];
  const sovMax = Math.max(1, ...ov.sov.map(s => s.count));
  const total = ov.sov.reduce((a, s) => a + s.count, 0);
  return (
    <>
      <div className="toolbar">
        <Link href="/briefs" className="btn"><Icon name="brief" size={15} />Today’s brief</Link>
        <Link href="/automations" className="btn"><span className="livedot pulse" />Next X search {nextXRun()}</Link>
        <span className="spacer" />
        {ov.hot.length > 0
          ? <Link href={`/leads?id=${encodeURIComponent(ov.hot[0].id)}`} className="prim" style={{ minWidth: 220 }}>Reply to {ov.hot.length} hot lead{ov.hot.length === 1 ? '' : 's'}</Link>
          : <Link href="/leads" className="prim" style={{ minWidth: 220 }}>Open leads</Link>}
      </div>

      <section className="grid-kpi" aria-label="Key numbers">
        <Kpi label="Hot leads" icon="trend" value={String(ov.hot.length)} note={ov.hot.length ? <span className="blink">{ov.hot.length === 1 ? 'Waiting for a reply' : `All ${ov.hot.length} waiting for a reply`}</span> : 'Nothing waiting'} tone={ov.hot.length ? 'red' : 'green'} delay={60} />
        <Kpi label="Relevant posts" icon="bars" value={String(ov.week.length)} note="X and Reddit · last 7 days" tone="green" delay={120} />
        <Kpi label="Reputation" icon="alert" value={String(ov.reputation.length)} note={ov.reputation.length ? 'Public Zapmail issues open' : 'No open issues'} tone={ov.reputation.length ? 'red' : 'green'} delay={180} />
        <Kpi label="Leads answered" icon="check" value={`${ov.answeredPct}%`} note={`${ov.answered} of ${ov.leadsWeek.length} leads this week`} tone={ov.answeredPct >= 50 ? 'green' : 'muted'} delay={240} />
      </section>

      <section className="pane rise" style={{ padding: '18px 20px', animationDelay: '120ms' }} aria-label="Conversation volume">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 15, fontWeight: 700 }}>Conversation volume</span><span className="lbl">Last 8 days</span>
          <span className="mono faint" style={{ marginLeft: 'auto', fontSize: 12 }}>{peak.count ? `peak ${fmtDate(peak.date)} · ${peak.count} posts` : 'no posts yet'}</span>
        </div>
        <div style={{ marginTop: 14 }}><Chart days={ov.days} /></div>
      </section>

      <section className="split">
        <div className="wide pane rise" style={{ padding: '16px 12px 10px', animationDelay: '180ms' }} aria-label="Action items">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 6px' }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>Action items</span><span className="count">{actions.length}</span>
            <Link href="/leads" className="faint" style={{ marginLeft: 'auto', fontSize: 13 }}>All leads</Link>
          </div>
          {actions.length === 0 && <div className="empty">All caught up. New leads appear here as soon as they are found.</div>}
          {actions.map((a, i) => (
            <Link key={a.id} href={`/leads?view=all&id=${encodeURIComponent(a.id)}`} className="row" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 8px', textDecoration: 'none' }}>
              <span className={i === 0 && a.hot ? 'ping' : ''} style={{ flex: '0 0 auto', width: 16, height: 16, borderRadius: '50%', border: `1.6px solid ${a.hot ? 'var(--red)' : 'rgba(244,239,232,.45)'}` }} />
              <span style={{ flex: 1, minWidth: 0, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><span className="faint">{a.verb} </span><b style={{ fontWeight: 600 }}>{a.who}</b><span className="muted"> · {a.text}</span></span>
              <span className="mono faint" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{a.meta}</span>
            </Link>
          ))}
        </div>
        <div className="narrow pane rise" style={{ padding: 20, animationDelay: '240ms' }} aria-label="Daily brief">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span className="lbl">Daily brief</span><span className="mono faint" style={{ fontSize: 12 }}>{ov.brief ? fmtDate(ov.brief.date) : '15:00'}</span></div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 26, lineHeight: 1.18, marginTop: 12 }}>{ov.brief?.headline || 'The first brief arrives at 15:00.'}</div>
          <Link href="/briefs" className="btn" style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}>Read the brief<Icon name="arrow" size={14} /></Link>
        </div>
      </section>

      {top && (
        <section className="pane rise" style={{ padding: 6, display: 'flex', flexWrap: 'wrap', gap: 6, animationDelay: '300ms' }} aria-label="Quick actions">
          <div style={{ flex: '1 1 180px', display: 'flex' }}><CopyButton text={top.reply} label="Copy top reply" className="btn" /></div>
          {top.postLink && <a href={top.postLink} target="_blank" rel="noreferrer" className="btn" style={{ flex: '1 1 150px', justifyContent: 'center' }}><Icon name="ext" size={15} />Open top lead</a>}
          <Link href="/leads?view=support" className="btn" style={{ flex: '1 1 150px', justifyContent: 'center' }}><Icon name="rep" size={15} />Reputation queue</Link>
          <Link href="/competitors" className="btn" style={{ flex: '1 1 150px', justifyContent: 'center' }}><Icon name="comp" size={15} />Competitors</Link>
        </section>
      )}

      <Acc title="Competitor pulse" meta={ov.changedToday.length ? `${ov.changedToday.length} page${ov.changedToday.length === 1 ? '' : 's'} changed · ${[...new Set(ov.changedToday.map(w => w.company))].join(', ')}` : `No changes · ${ds.watch.length} pages tracked`}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 10 }}>
          {[...new Set(ds.watch.map(w => w.company))].map(c => {
            const pages = ds.watch.filter(w => w.company === c); const ch = pages.filter(w => /changed/i.test(w.status));
            return <Link key={c} href="/competitors" className={`pane${ch.length ? ' hot' : ''}`} style={{ padding: 14, textDecoration: 'none', background: ch.length ? 'rgba(255,255,255,.07)' : undefined }}>
              <div className={`lbl${ch.length ? ' red' : ''}`}>{ch.length ? `Changed ${pages[0].checked.slice(11, 16)}` : 'No change'}</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>{c}{c === 'Zapmail' ? ' · our site' : ''}</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 4, lineHeight: 1.45 }}>{(pages.find(p => /pricing/i.test(p.page)) || pages[0]).headline}</div></Link>;
          })}
        </div>
      </Acc>
      <Acc title="Share of voice" meta={ov.sov.map(s => `${s.product} ${s.count}`).join(' · ')}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {ov.sov.map(s => (
            <div key={s.product} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
              <span style={{ width: 90 }}>{s.product}</span>
              <span style={{ flex: 1, height: 6, borderRadius: 6, background: 'rgba(255,255,255,.08)' }}><span style={{ display: 'block', width: `${(s.count / sovMax) * 100}%`, height: 6, borderRadius: 6, background: s.product === 'Zapmail' ? 'var(--orange)' : 'rgba(244,239,232,.45)' }} /></span>
              <span className="mono muted" style={{ fontSize: 12, width: 64, textAlign: 'right' }}>{s.count} · {total ? Math.round(100 * s.count / total) : 0}%</span>
            </div>
          ))}
          <div className="mono faint" style={{ fontSize: 11 }}>Posts saved in the last 7 days that mention each product</div>
        </div>
      </Acc>
      <Acc title="Automations" meta={`${SCHEDULE.length} live · next X search ${nextXRun()}`}>
        {SCHEDULE.map(s => (
          <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', borderTop: '1px solid var(--line)', fontSize: 14, flexWrap: 'wrap' }}>
            <span className="livedot pulse" /><span style={{ fontWeight: 600, flex: '1 1 180px' }}>{s.name}</span><span className="mono faint" style={{ fontSize: 12 }}>{s.when}</span>
          </div>
        ))}
      </Acc>
    </>
  );
}

function Kpi({ label, icon, value, note, tone, delay }: { label: string; icon: string; value: string; note: React.ReactNode; tone: 'red' | 'green' | 'muted'; delay: number }) {
  return (
    <div className="pane rise" style={{ padding: '16px 18px', animationDelay: `${delay}ms` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span className="lbl">{label}</span><span className="faint" style={{ display: 'flex' }}><Icon name={icon} size={15} /></span></div>
      <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-.02em', marginTop: 10, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div className={tone === 'muted' ? 'muted' : tone} style={{ fontSize: 13, marginTop: 4 }}>{note}</div>
    </div>
  );
}
