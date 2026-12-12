'use client';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { setLeadStatus } from '@/app/actions';

export type PaletteLead = { id: string; handle: string; snippet: string; score: number; reply: string; link: string };
type Item = { id: string; group: string; icon: string; label: string; meta?: string; run: () => void | Promise<void> };

export default function Palette({ leads, sheetUrl, readOnly = false }: { leads: PaletteLead[]; sheetUrl: string; readOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [note, setNote] = useState('');
  const [, start] = useTransition();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const top = leads[0];

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o); }
      else if (e.key === 'Escape') setOpen(false);
    };
    const ev = () => setOpen(true);
    window.addEventListener('keydown', key); window.addEventListener('radar:palette', ev);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('radar:palette', ev); };
  }, []);
  useEffect(() => { if (open) { setQ(''); setSel(0); setNote(''); setTimeout(() => input.current?.focus(), 10); } }, [open]);

  const go = (href: string) => () => { setOpen(false); router.push(href); };
  const items = useMemo<Item[]>(() => {
    const base: Item[] = [];
    if (top) {
      base.push({ id: 'copy', group: 'Quick actions', icon: 'copy', label: `Copy reply for ${top.handle}`, meta: `score ${top.score}`, run: async () => { try { await navigator.clipboard.writeText(top.reply); setNote('Reply copied'); } catch { setNote('Copy blocked by the browser'); } setTimeout(() => setOpen(false), 700); } });
      if (top.link) base.push({ id: 'open', group: 'Quick actions', icon: 'ext', label: `Open ${top.handle}’s post`, meta: 'new tab', run: () => { window.open(top.link, '_blank', 'noopener'); setOpen(false); } });
      if (!readOnly) base.push({ id: 'replied', group: 'Quick actions', icon: 'check', label: `Mark ${top.handle} as replied`, meta: 'updates sheet', run: () => start(async () => { await setLeadStatus(top.id, 'Replied'); setNote('Marked as replied'); router.refresh(); setTimeout(() => setOpen(false), 700); }) });
    }
    base.push({ id: 'refresh', group: 'Quick actions', icon: 'refresh', label: 'Refresh data now', meta: 'from the sheet', run: () => { router.refresh(); setOpen(false); } });
    if (sheetUrl) base.push({ id: 'sheet', group: 'Quick actions', icon: 'sheet', label: 'Open the Google Sheet', meta: 'new tab', run: () => { window.open(sheetUrl, '_blank', 'noopener'); setOpen(false); } });
    base.push(
      { id: 'g-o', group: 'Jump to', icon: 'overview', label: 'Overview', meta: 'G O', run: go('/') },
      { id: 'g-l', group: 'Jump to', icon: 'leads', label: 'Leads', meta: 'G L', run: go('/leads') },
      { id: 'g-r', group: 'Jump to', icon: 'rep', label: 'Reputation', run: go('/leads?view=support') },
      { id: 'g-c', group: 'Jump to', icon: 'comp', label: 'Competitors', meta: 'G C', run: go('/competitors') },
      { id: 'g-v', group: 'Jump to', icon: 'reviews', label: 'Reviews', run: go('/reviews') },
      { id: 'g-b', group: 'Jump to', icon: 'brief', label: 'Briefs', run: go('/briefs') },
      { id: 'g-a', group: 'Jump to', icon: 'auto', label: 'Automations', run: go('/automations') }
    );
    const ql = q.trim().toLowerCase();
    if (!ql) return base;
    const people = leads.filter(l => `${l.handle} ${l.snippet}`.toLowerCase().includes(ql)).slice(0, 6)
      .map(l => ({ id: 'l-' + l.id, group: 'Leads', icon: 'social', label: `${l.handle} · ${l.snippet.slice(0, 60)}${l.snippet.length > 60 ? '…' : ''}`, meta: String(l.score), run: go(`/leads?view=all&id=${encodeURIComponent(l.id)}`) }));
    return [...people, ...base.filter(i => i.label.toLowerCase().includes(ql))];
  }, [q, leads, top, sheetUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { setSel(0); }, [q]);
  if (!open) return null;
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(items.length - 1, s + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(0, s - 1)); }
    if (e.key === 'Enter' && items[sel]) { e.preventDefault(); items[sel].run(); }
  };
  let last = '';
  return (
    <div className="overlay" onMouseDown={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="Search and quick actions" className="win palette" onMouseDown={e => e.stopPropagation()} onKeyDown={onKey}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderBottom: '1px solid var(--line)' }}>
          <span className="faint" style={{ display: 'flex' }}><Icon name="search" size={18} /></span>
          <input ref={input} value={q} onChange={e => setQ(e.target.value)} placeholder="Search people and posts, or run a command" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cmd-list" />
          <button className="btn" onClick={() => setOpen(false)} style={{ padding: '3px 8px', fontFamily: 'var(--mono)', fontSize: 11 }}>esc</button>
        </div>
        <div id="cmd-list" role="listbox" style={{ padding: '6px 2px', maxHeight: '56vh', overflowY: 'auto' }}>
          {items.length === 0 && <div className="empty">No matches for “{q}”</div>}
          {items.map((it, i) => {
            const head = it.group !== last ? (last = it.group, <div key={'h' + it.group} className="lbl" style={{ padding: '12px 12px 6px' }}>{it.group}</div>) : null;
            return [head, <button key={it.id} role="option" aria-selected={i === sel} className="cmd" onMouseEnter={() => setSel(i)} onClick={() => it.run()}>
              <span className="faint" style={{ display: 'flex' }}><Icon name={it.icon} /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.label}</span>{it.meta && <span className="mono faint" style={{ fontSize: 11 }}>{it.meta}</span>}</button>];
          })}
        </div>
        <div className="mono faint" style={{ display: 'flex', gap: 16, padding: '10px 12px', borderTop: '1px solid var(--line)', fontSize: 11 }}>
          <span>↑↓ move</span><span>↵ run</span>{note && <span className="green">{note}</span>}<span style={{ marginLeft: 'auto' }}>esc close</span>
        </div>
      </div>
    </div>
  );
}
export function openPalette() { window.dispatchEvent(new Event('radar:palette')); }
