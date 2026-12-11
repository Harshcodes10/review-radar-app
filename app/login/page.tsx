import type { Metadata } from 'next';
import Scene from '@/components/Scene';
import { signIn } from '@/auth';

export const metadata: Metadata = { title: 'Sign in' };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; callbackUrl?: string }> }) {
  const sp = await searchParams;
  const raw = (sp.callbackUrl || '/').replace(/^https?:\/\/[^/]+/, '');
  const to = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
  return (
    <div className="stage" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <Scene />
      <div className="win" style={{ width: 420, maxWidth: '100%', margin: 0, padding: '34px 32px 28px' }}>
        <div className="brand" style={{ padding: 0 }}><span className="mark">R</span><span className="name">Radar</span></div>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: '26px 0 6px', letterSpacing: '-.01em' }}>Sign in</h1>
        <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>Market intelligence for Zapmail. Access is limited to approved team members.</p>
        {sp.error && <div role="alert" className="pane hot" style={{ marginTop: 18, padding: '10px 12px', fontSize: 13 }}>{sp.error === 'AccessDenied' ? 'This Google account is not on the access list. Ask an admin to add it.' : 'Sign-in failed. Please try again.'}</div>}
        <form action={async () => { 'use server'; await signIn('google', { redirectTo: to }); }} style={{ marginTop: 22 }}>
          <button type="submit" className="prim" style={{ width: '100%', padding: '12px 18px' }}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" /></svg>
            Continue with Google
          </button>
        </form>
        <div className="mono faint" style={{ fontSize: 11, marginTop: 18, textAlign: 'center' }}>Public sources only · no passwords stored</div>
      </div>
    </div>
  );
}
