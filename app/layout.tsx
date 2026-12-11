import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import '@fontsource/instrument-serif/400.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Radar', template: '%s · Radar' },
  description: 'Market intelligence for Zapmail: leads, reputation, competitors and reviews.',
  robots: { index: false, follow: false },
  icons: { icon: '/icon.svg' }
};
export const viewport: Viewport = { themeColor: '#1d1714', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
