'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { setLeadStatus } from '@/app/actions';

export function CopyButton({ text, label = 'Copy reply', className = 'prim' }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button className={className} style={{ flex: 1 }} disabled={!text} onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); } catch {} }}>
      <Icon name={done ? 'check' : 'copy'} size={15} />{done ? 'Copied' : label}
    </button>
  );
}

export function StatusButtons({ id, status, demo }: { id: string; status: string; demo: boolean }) {
  const [pending, start] = useTransition();
  const [current, setCurrent] = useState(status || 'New');
  const [err, setErr] = useState('');
  const router = useRouter();
  const set = (s: string) => start(async () => {
    const prev = current; setCurrent(s); setErr('');
    try { await setLeadStatus(id, s); router.refresh(); } catch { setCurrent(prev); setErr('Could not update the sheet. Try again.'); }
  });
  const B = ({ s, icon }: { s: string; icon?: string }) => (
    <button className={`btn${current === s ? (s === 'Replied' ? ' good on' : ' on') : ''}`} aria-pressed={current === s} disabled={pending} onClick={() => set(current === s ? 'New' : s)}>
      {icon && <Icon name={icon} size={14} />}{s}
    </button>
  );
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}><B s="Replied" icon="check" /><B s="In DM" /><B s="Not relevant" /></div>
      <div className="mono faint" style={{ fontSize: 11, marginTop: 8, minHeight: 14 }}>
        {pending ? 'Saving to the sheet…' : err ? <span className="red">{err}</span> : demo ? 'Demo mode: changes are not saved' : current !== 'New' ? `Status: ${current}` : 'Click again to undo'}
      </div>
    </div>
  );
}
