import { Suspense } from 'react';
import Scene from '@/components/Scene';
import Sidebar from '@/components/Sidebar';
import TitleBar from '@/components/TitleBar';
import Palette from '@/components/Palette';
import Toast from '@/components/Toast';
import AutoRefresh from '@/components/AutoRefresh';
import { getData, isDemo } from '@/lib/sheets';
import { overview, handle } from '@/lib/data';
import { auth, demoBypass, publicWindow } from '@/auth';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [ds, session] = await Promise.all([getData(), demoBypass() ? Promise.resolve(null) : auth()]);
  const pw = publicWindow();
  const guest = !session?.user && !demoBypass();
  const ov = overview(ds);
  const demo = isDemo();
  const sheetUrl = process.env.SHEET_ID ? `https://docs.google.com/spreadsheets/d/${process.env.SHEET_ID}/edit` : '';
  const pal = [...ov.hot, ...ov.warm, ...ds.leads.filter(l => l.score < 60)].slice(0, 200)
    .map(l => ({ id: l.id, handle: handle(l), snippet: l.snippet, score: l.score, reply: l.reply, link: l.postLink }));
  const a = ov.alert;
  return (
    <div className="stage">
      <Scene />
      <div className="shell">
        <div className="win">
          <TitleBar />
          <div className="body">
            <Suspense fallback={<aside className="side" />}><Sidebar counts={{ hot: ov.hot.length, reputation: ov.reputation.length, changes: ov.changedToday.length }}
              user={session?.user ? { name: session.user.name || '', email: session.user.email || '' } : null} sheetUrl={guest ? '' : sheetUrl} demo={demo} guest={guest} /></Suspense>
            <main className="main" id="content">
              {guest && pw.open && <div className="pane" role="note" style={{ padding: '10px 14px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 10 }}><span className="livedot pulse" /><span>Public read-only view until <b>{new Date(pw.until).toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })} IST</b>. Sign in to update leads.</span><a href="/login" className="btn" style={{ marginLeft: 'auto', padding: '6px 12px' }}>Sign in</a></div>}
              {children}</main>
          </div>
        </div>
      </div>
      <Palette leads={pal} sheetUrl={guest ? '' : sheetUrl} readOnly={guest} />
      <Toast alert={a ? { id: a.id, kind: a.owner === 'Support' ? 'support' : 'hot', handle: handle(a), text: a.snippet, score: a.score } : null} />
      <AutoRefresh />
    </div>
  );
}
