'use client';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { openPalette } from './Palette';
const NAMES: Record<string, string> = { '/': 'Overview', '/leads': 'Leads', '/competitors': 'Competitors', '/reviews': 'Reviews', '/briefs': 'Briefs', '/automations': 'Automations' };
export default function TitleBar() {
  const path = usePathname();
  const name = NAMES['/' + (path.split('/')[1] || '')] || 'Radar';
  return (
    <div className="titlebar">
      <div className="dots" aria-hidden="true"><span /><span /><span /></div>
      <div className="wtitle">Radar — {name}</div>
      <button className="btn" onClick={openPalette} aria-label="Search or run a command (Command K)" style={{ padding: '6px 8px 6px 10px', gap: 10, color: 'var(--t3)', minWidth: 160 }}>
        <Icon name="search" size={14} /><span style={{ flex: 1, textAlign: 'left', fontWeight: 500 }}>Search</span><kbd>⌘K</kbd>
      </button>
    </div>
  );
}
