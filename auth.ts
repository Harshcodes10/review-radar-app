import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

const list = (v?: string) => (v || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

export function isAllowed(email?: string | null) {
  if (!email) return false;
  const e = email.toLowerCase();
  const emails = list(process.env.ALLOWED_EMAILS);
  const domains = list(process.env.ALLOWED_DOMAINS).map(d => d.replace(/^@/, ''));
  return emails.includes(e) || domains.some(d => e.endsWith('@' + d));
}

/** Local preview only: skipping sign-in requires BOTH flags, so a single stray env var can never open the real data. */
export const demoBypass = () => process.env.AUTH_DISABLED === '1' && process.env.DEMO_MODE === '1';

/**
 * Temporary public view. Set PUBLIC_ACCESS_UNTIL to an end time, e.g. 2026-12-12T13:00:00+05:30.
 * Until then the pages open without sign-in (read-only); afterwards it locks itself again.
 * Capped at 24 hours ahead, so a typo can never leave the site open for long.
 */
export function publicWindow(): { open: boolean; until: number } {
  const until = Date.parse(process.env.PUBLIC_ACCESS_UNTIL || '');
  const left = until - Date.now();
  return { open: Number.isFinite(until) && left > 0 && left <= 24 * 3600e3, until };
}

export const authBypassed = () => demoBypass() || publicWindow().open;

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: '/login', error: '/login' },
  callbacks: {
    signIn({ profile }) {
      return !!profile?.email_verified && isAllowed(profile?.email);
    },
    authorized({ auth: session }) {
      return authBypassed() || isAllowed(session?.user?.email);
    }
  }
});
