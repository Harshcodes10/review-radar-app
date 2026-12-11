import type { Metadata } from 'next';
import { SCHEDULE, nextXRun } from '@/lib/data';
import { getData, isDemo } from '@/lib/sheets';

export const metadata: Metadata = { title: 'Automations' };

export default async function Automations() {
  const ds = await getData();
  return (
    <>
      <div className="toolbar"><span className="mono faint" style={{ fontSize: 12 }}>Runs in n8n on Google Cloud · data in Google Sheets · this app reads it every minute</span></div>
      <section className="pane rise" style={{ padding: '8px 4px' }} aria-label="Automations">
        {SCHEDULE.map((s, i) => (
          <div key={s.name} className="row" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', flexWrap: 'wrap', borderTop: i ? '1px solid var(--line)' : 0, borderRadius: 0 }}>
            <span className="livedot pulse" />
            <span style={{ flex: '1 1 220px', minWidth: 0 }}><span style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>{s.name}</span><span className="muted" style={{ display: 'block', fontSize: 13, marginTop: 3 }}>{s.detail}</span></span>
            <span className="mono faint" style={{ fontSize: 12 }}>{s.when}{i === 0 ? ` · next ${nextXRun()}` : ''}</span>
          </div>))}
      </section>
      <section className="grid-kpi">
        <div className="pane" style={{ padding: '16px 18px' }}><div className="lbl">Posts saved</div><div style={{ fontSize: 30, fontWeight: 700, marginTop: 8 }}>{ds.leads.length}</div></div>
        <div className="pane" style={{ padding: '16px 18px' }}><div className="lbl">Reviews tagged</div><div style={{ fontSize: 30, fontWeight: 700, marginTop: 8 }}>{ds.reviews.length}</div></div>
        <div className="pane" style={{ padding: '16px 18px' }}><div className="lbl">Pages watched</div><div style={{ fontSize: 30, fontWeight: 700, marginTop: 8 }}>{ds.watch.length}</div></div>
        <div className="pane" style={{ padding: '16px 18px' }}><div className="lbl">Data source</div><div style={{ fontSize: 18, fontWeight: 700, marginTop: 14 }}>{isDemo() ? 'Sample data' : 'Live sheet'}</div><div className="mono faint" style={{ fontSize: 11, marginTop: 4 }}>read {new Date(ds.fetchedAt).toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })} IST</div></div>
      </section>
    </>
  );
}
