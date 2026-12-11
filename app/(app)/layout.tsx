import { Suspense } from 'react';
import Scene from '@/components/Scene';
import Sidebar from '@/components/Sidebar';
import TitleBar from '@/components/TitleBar';
import Palette from '@/components/Palette';
import Toast from '@/components/Toast';
import AutoRefresh from '@/components/AutoRefresh';
import { getData, isDemo } from '@/lib/sheets';
import { overview, handle } from '@/lib/data';
import { auth, authBypassed } from '@/auth';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [ds, session] = await Promise.all([getData(), authBypassed() ? Promise.resolve(null) : auth()]);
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
              user={session?.user ? { name: session.user.name || '', email: session.user.email || '' } : null} sheetUrl={sheetUrl} demo={demo} /></Suspense>
            <main className="main" id="content">{children}</main>
          </div>
        </div>
      </div>
      <Palette leads={pal} sheetUrl={sheetUrl} />
      <Toast alert={a ? { id: a.id, kind: a.owner === 'Support' ? 'support' : 'hot', handle: handle(a), text: a.snippet, score: a.score } : null} />
      <AutoRefresh />
    </div>
  );
}
