import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import { CopyButton, StatusButtons } from '@/components/LeadActions';
import { getData, isDemo } from '@/lib/sheets';
import { auth, demoBypass } from '@/auth';
import { byScore, byNewest, handle, displayName, identity, fmtDate, isOpen, isSupport, daysAgo } from '@/lib/data';
import type { Lead } from '@/lib/types';

export const metadata: Metadata = { title: 'Leads' };
type SP = Promise<{ view?: string; platform?: string; min?: string; id?: string; sort?: string }>;

const SHORT: Record<string, string> = { 'Asking for recommendations': 'Asking', 'Looking for alternatives': 'Leaving', 'Comparing': 'Comparing', 'Complaining': 'Complaint', 'Praising': 'Praise', 'Other': 'Other' };
const VIEWS = [{ k: 'open', label: 'Unanswered' }, { k: 'support', label: 'Reputation' }, { k: 'done', label: 'Handled' }, { k: 'all', label: 'All' }];

export default async function Leads({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const view = VIEWS.some(v => v.k === sp.view) ? sp.view! : 'open';
  const platform = ['X', 'Reddit'].includes(sp.platform || '') ? sp.platform! : 'all';
  const min = [0, 40, 60, 80].includes(Number(sp.min)) ? Number(sp.min) : view === 'all' ? 0 : 40;
  const sort = sp.sort === 'score' ? 'score' : 'new';
  const ds = await getData();
  let rows = ds.leads.filter(l => {
    if (platform !== 'all' && !(platform === 'Reddit' ? /reddit|hacker/i.test(l.platform) : l.platform === platform)) return false;
    if (l.score < min) return false;
    if (view === 'open') return isOpen(l) && !isSupport(l);
    if (view === 'support') return isOpen(l) && (isSupport(l) || (/zapmail/i.test(`${l.product} ${l.snippet}`) && l.sentiment === 'Negative'));
    if (view === 'done') return !isOpen(l);
    return true;
  }).sort(sort === 'score' ? byScore : byNewest);
  const selected: Lead | undefined = ds.leads.find(l => l.id === sp.id) || rows[0];
  const href = (p: Record<string, string | number | undefined>) => {
    const q = new URLSearchParams(); const m = { view, platform, min, sort, id: undefined as string | undefined, ...p };
    if (m.view !== 'open') q.set('view', String(m.view)); if (m.platform !== 'all') q.set('platform', String(m.platform));
    if (m.min !== (m.view === 'all' ? 0 : 40)) q.set('min', String(m.min)); if (m.sort === 'score') q.set('sort', 'score'); if (m.id) q.set('id', String(m.id));
    const s = q.toString(); return '/leads' + (s ? '?' + s : '');
  };
  const demo = isDemo();
  const session = demoBypass() ? null : await auth();
  const readOnly = !session?.user && !demoBypass();
  return (
    <>
      <div className="toolbar">
        <div className="pane seg" role="tablist" aria-label="Status">{VIEWS.map(v => <Link key={v.k} href={href({ view: v.k })} role="tab" aria-selected={view === v.k} className={`btn${view === v.k ? ' on' : ' ghost'}`}>{v.label}</Link>)}</div>
        <div className="pane seg" aria-label="Platform">{[['all', 'All platforms'], ['X', 'X'], ['Reddit', 'Reddit']].map(([k, l]) => <Link key={k} href={href({ platform: k })} className={`btn${platform === k ? ' on' : ' ghost'}`}>{l}</Link>)}</div>
        <div className="pane seg" aria-label="Minimum score">{[0, 40, 60, 80].map(m => <Link key={m} href={href({ min: m })} className={`btn${min === m ? ' on' : ' ghost'}`}>{m ? `${m}+` : 'Any'}</Link>)}</div>
        <div className="pane seg" aria-label="Sort">{[['new', 'Newest'], ['score', 'Highest score']].map(([k, l]) => <Link key={k} href={href({ sort: k })} className={`btn${sort === k ? ' on' : ' ghost'}`}>{l}</Link>)}</div>
        <span className="spacer" /><span className="mono faint" style={{ fontSize: 12 }}>{rows.length} {rows.length === 1 ? 'post' : 'posts'}</span>
      </div>
      <div className="split">
        <div className="wide pane rise" style={{ padding: 4, overflowX: 'auto' }}>
          {rows.length === 0 ? <div className="empty">Nothing here right now. Try another filter or check back after the next X search.</div> : (
            <table className="t" style={{ minWidth: 640 }}>
              <thead><tr><th scope="col" style={{ width: '9%' }}>Score</th><th scope="col" style={{ width: '22%' }}>Person</th><th scope="col" style={{ width: '49%' }}>What they said</th><th scope="col" style={{ width: '12%' }}>Intent</th><th scope="col" style={{ width: '8%' }}>Status</th></tr></thead>
              <tbody>
                {rows.slice(0, 150).map(l => {
                  const h = href({ id: l.id }); const sel = selected?.id === l.id; const hot = l.score >= 80;
                  return (
                    <tr key={l.id} className={sel ? 'sel' : ''}>
                      <td><Link className="cell" href={h} scroll={false} aria-label={`Open ${handle(l)}`}><span className={`score${hot ? ' hot' : ''}${hot && isOpen(l) && sel ? ' ping' : ''}`}>{l.score}</span></Link></td>
                      <th scope="row" style={{ fontWeight: 400 }}><Link className="cell" href={h} scroll={false}><div style={{ fontSize: 14, fontWeight: 600 }}>{handle(l)}</div><div className="faint" style={{ fontSize: 12, marginTop: 3 }}>{identity(l) || displayName(l) || l.platform}</div></Link></th>
                      <td><Link className="cell muted" href={h} scroll={false} style={{ fontSize: 14, lineHeight: 1.5 }}>{l.snippet}</Link></td>
                      <td><Link className="cell mono faint" href={h} scroll={false} style={{ fontSize: 12, lineHeight: 1.6 }}>{SHORT[l.intent] || l.intent}<br />{l.platform} · {fmtDate(l.date)}</Link></td>
                      <td><Link className="cell" href={h} scroll={false}><span className={`mono${isOpen(l) && hot ? ' red blink' : isOpen(l) ? ' faint' : ' green'}`} style={{ fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase' }}>{l.status || 'New'}</span></Link></td>
                    </tr>);
                })}
              </tbody>
            </table>)}
        </div>
        <aside className="narrow pane rise" aria-label="Selected lead" style={{ padding: 20, animationDelay: '100ms', position: 'sticky', top: 16 }}>
          {!selected ? <div className="empty">Select a lead to see the reply.</div> : <LeadPanel l={selected} demo={demo} readOnly={readOnly} />}
        </aside>
      </div>
    </>
  );
}

function LeadPanel({ l, demo, readOnly }: { l: Lead; demo: boolean; readOnly: boolean }) {
  const hot = l.score >= 80; const kind = isSupport(l) ? 'Support' : hot ? 'Hot lead' : l.score >= 60 ? 'Warm lead' : 'Post';
  const facts = l.notes.split(' · ').filter(n => n && !/^Found via/i.test(n));
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span className={`lbl${hot || isSupport(l) ? ' red' : ''}`}>{kind} · {l.score}</span><span className="mono faint" style={{ fontSize: 12 }}>{l.platform} · {fmtDate(l.date)}{isOpen(l) && daysAgo(l.date) ? ` · ${daysAgo(l.date)}d` : ''}</span></div>
      <div style={{ fontSize: 20, fontWeight: 700, marginTop: 10, wordBreak: 'break-word' }}>{l.profileLink ? <a href={l.profileLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>{handle(l)}</a> : handle(l)}</div>
      <div className="faint" style={{ fontSize: 13, marginTop: 2 }}>{[displayName(l), identity(l)].filter(Boolean).join(' · ') || ' '}</div>
      <div className="lbl" style={{ marginTop: 20 }}>1 · Read</div>
      <p className="muted" style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.6 }}>{l.snippet}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}><span className="chip">{l.intent}</span>{l.theme && <span className="chip">{l.theme}</span>}{facts.slice(0, 2).map(f => <span key={f} className="chip">{f}</span>)}</div>
      <div className="lbl" style={{ marginTop: 18 }}>2 · Reply</div>
      {l.reply ? <div className="pane" style={{ marginTop: 8, padding: 14, fontSize: 14, lineHeight: 1.6, background: 'rgba(255,255,255,.05)' }}>{l.reply}</div>
        : <div className="faint" style={{ marginTop: 8, fontSize: 13 }}>No suggested reply for this post (low intent or a competitor’s promotion).</div>}
      <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
        <CopyButton text={l.reply} />
        {l.postLink && <a href={l.postLink} target="_blank" rel="noreferrer" className="btn" style={{ flex: 1, justifyContent: 'center' }}><Icon name="ext" size={15} />Open on {l.platform === 'X' ? 'X' : l.platform}</a>}
      </div>
      <div className="mono faint" style={{ fontSize: 11, marginTop: 8 }}>Check the reply, then post it from a named Zapmail account.</div>
      <div className="lbl" style={{ marginTop: 18 }}>3 · Log it</div>
      <div style={{ marginTop: 8 }}>{readOnly ? <div className="mono faint" style={{ fontSize: 12 }}>Status: {l.status || 'New'} · <a href="/login">sign in</a> to update</div> : <StatusButtons key={l.id} id={l.id} status={l.status} demo={demo} />}</div>
      {(l.bio || l.website) && (
        <details style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
          <summary className="lbl" style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', listStyle: 'none' }}><span className="chev"><Icon name="chev" size={13} /></span>About this person</summary>
          {l.bio && <p className="muted" style={{ fontSize: 13, lineHeight: 1.55, margin: '10px 0 0' }}>{l.bio}</p>}
          {l.website && <a href={l.website} target="_blank" rel="noreferrer" className="mono" style={{ display: 'inline-block', marginTop: 8, fontSize: 12 }}>{l.website.replace(/^https?:\/\/(www\.)?/, '').split(/[?#]/)[0]}</a>}
        </details>)}
    </>
  );
}
