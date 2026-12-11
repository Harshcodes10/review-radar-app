import Link from 'next/link';
import Scene from '@/components/Scene';
export default function NotFound() {
  return (
    <div className="stage" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <Scene />
      <div className="win" style={{ width: 420, maxWidth: '100%', margin: 0, padding: 32, textAlign: 'center' }}>
        <div className="lbl">404</div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 34, marginTop: 10 }}>Nothing on the radar here.</div>
        <Link href="/" className="prim" style={{ marginTop: 22 }}>Back to overview</Link>
      </div>
    </div>
  );
}
