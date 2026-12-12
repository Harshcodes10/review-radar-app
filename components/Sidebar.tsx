'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import Icon from './Icon';
import { doSignOut } from '@/app/auth-actions';

type Counts = { hot: number; reputation: number; changes: number };
export default function Sidebar({ counts, user, sheetUrl, demo, guest = false }: { counts: Counts; user: { name: string; email: string } | null; sheetUrl: string; demo: boolean; guest?: boolean }) {
  const path = usePathname();
  const view = useSearchParams().get('view');
  const Item = ({ href, icon, label, end }: { href: string; icon: string; label: string; end?: React.ReactNode }) => {
    const [p, q] = href.split('?');
    const on = p === '/' ? path === '/' : p === '/leads' ? path === '/leads' && (q ? view === 'support' : view !== 'support') : path.startsWith(p);
    return <Link href={href} className="nav" aria-current={on ? 'page' : undefined}><Icon name={icon} /><span>{label}</span>{end && <span className="end">{end}</span>}</Link>;
  };
  const Count = ({ n, hot = true }: { n: number; hot?: boolean }) => n ? <span className={`count${hot ? ' hot ping' : ''}`}>{n}</span> : null;
  return (
    <aside className="side" aria-label="Sidebar">
      <Link href="/" className="brand" aria-label="Radar home"><span className="mark">R</span><span className="name">Radar</span></Link>
      <nav aria-label="Main" style={{ marginTop: 18 }}>
        <Item href="/" icon="overview" label="Overview" />
        <div className="lbl group">Act</div>
        <Item href="/leads" icon="leads" label="Leads" end={<Count n={counts.hot} />} />
        <Item href="/leads?view=support" icon="rep" label="Reputation" end={<Count n={counts.reputation} />} />
        <div className="lbl group">Monitor</div>
        <Item href="/competitors" icon="comp" label="Competitors" end={<Count n={counts.changes} hot={false} />} />
        <Item href="/reviews" icon="reviews" label="Reviews" />
        <div className="lbl group">Reports</div>
        <Item href="/briefs" icon="brief" label="Briefs" />
      </nav>
      <div className="foot" style={{ marginTop: 'auto', paddingTop: 30, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Item href="/automations" icon="auto" label="Automations" end={<span className="mono green" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 6 }}><span className="livedot pulse" />6 live</span>} />
        {sheetUrl && <a href={sheetUrl} target="_blank" rel="noreferrer" className="nav"><Icon name="sheet" /><span>Open the sheet</span></a>}
        <div style={{ borderTop: '1px solid var(--line)', marginTop: 10, paddingTop: 12, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 8px 0' }}>
          <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
            {(user?.name || (guest ? 'Guest' : 'Demo')).split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase()}
          </span>
          <span style={{ minWidth: 0, flex: 1 }}><span style={{ display: 'block', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || (guest ? 'Guest' : 'Demo preview')}</span>
            <span className="faint" style={{ display: 'block', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{demo ? 'Sample data' : guest ? 'Read-only view' : user?.email}</span></span>
          {user && <form action={doSignOut}><button type="submit" className="btn ghost" aria-label="Sign out" title="Sign out" style={{ padding: 6 }}><Icon name="logout" size={15} /></button></form>}
        </div>
      </div>
    </aside>
  );
}
