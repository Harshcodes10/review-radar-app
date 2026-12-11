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
export const authBypassed = () => process.env.AUTH_DISABLED === '1' && process.env.DEMO_MODE === '1';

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
