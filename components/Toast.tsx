'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
export type Alert = { id: string; kind: 'hot' | 'support'; handle: string; text: string; score: number } | null;
export default function Toast({ alert }: { alert: Alert }) {
  const [state, setState] = useState<'hidden' | 'in' | 'out'>('hidden');
  useEffect(() => {
    if (!alert) return;
    let seen = '';
    try { seen = sessionStorage.getItem('radar-alert') || ''; } catch {}
    if (seen === alert.id) return;
    const a = setTimeout(() => setState('in'), 1200);
    const b = setTimeout(() => setState('out'), 9500);
    const c = setTimeout(() => setState('hidden'), 9900);
    try { sessionStorage.setItem('radar-alert', alert.id); } catch {}
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c); };
  }, [alert?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!alert || state === 'hidden') return null;
  return (
    <div role="status" aria-live="polite" className={`toast${state === 'out' ? ' out' : ''}`}>
      <span className="ping" style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--red)', flex: '0 0 auto' }} />
      <span className="lbl red">{alert.kind === 'hot' ? 'Hot lead' : 'Zapmail alert'}</span>
      <Link href={`/leads?view=all&id=${encodeURIComponent(alert.id)}`} style={{ fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>{alert.handle} · {alert.score}</Link>
      <span className="faint" style={{ fontSize: 13, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{alert.text}</span>
      <button className="btn ghost" onClick={() => setState('out')} aria-label="Dismiss" style={{ padding: 4 }}><Icon name="x" size={14} /></button>
    </div>
  );
}
