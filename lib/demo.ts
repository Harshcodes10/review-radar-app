import type { Dataset } from './types';
import raw from './demo.json';
import { pageHeadline } from './headline';

type R = Record<string, any>;
/** Sample data for local preview (DEMO_MODE=1). Snapshot of public posts and reviews, shifted so dates stay recent. */
export function demoData(): Dataset {
  const base = Date.parse('2026-12-11T12:00:00+05:30');
  const shift = Math.max(0, Math.floor((Date.now() - base) / 864e5));
  const move = (d: string) => (shift && d ? new Date(Date.parse(d) + shift * 864e5).toISOString().slice(0, 10) : d);
  const leads = (raw.social as R[]).map((s, i) => ({
    id: s.id, row: i + 2, platform: s.platform, product: s.product || '', market: 'Email infrastructure',
    postedBy: s.postedBy, profileLink: s.postedBy?.startsWith('@') ? `https://x.com/${s.postedBy.slice(1).split(' ')[0]}` : '',
    postLink: s.id.startsWith('X-') && !s.id.includes('demo') ? `https://x.com/${s.postedBy.slice(1).split(' ')[0]}/status/${s.id.slice(2)}` : '',
    date: move(s.date), snippet: s.snippet, intent: s.intent, sentiment: s.sentiment, theme: s.theme, urgency: s.urgency, reply: s.reply,
    status: 'New', owner: s.owner, notes: s.notes, score: Number(s.score) || 0, role: s.role, company: s.company, website: s.website,
    followers: s.followers ?? null, bio: ''
  }));
  const reviews = (raw.reviews as R[]).map(r => ({
    id: r.id, product: r.product, ours: r.ours === 'yes', source: r.source, postedBy: r.postedBy, details: r.details, profileLink: r.profileLink,
    reviewLink: r.reviewLink, date: r.date, rating: Number(r.rating) || 0, text: r.text, theme: r.theme, sentiment: r.sentiment,
    intent: r.intent || '', churnRisk: r.churnRisk || '', summary: r.summary || ''
  }));
  const watch = (raw.watch as string[][]).map(w => ({ company: w[0], page: w[1], url: w[2], headline: pageHeadline(w[0], w[3]), checked: w[4], status: w[5], active: true }));
  const briefs = [{ date: move('2026-12-11'), market: 'Zapmail (social)', headline: 'A 75–100k/day sender is shopping for infrastructure; answer before a competitor does',
    text: '• A high-volume buyer is asking which provider to use.\n• Two people are comparing InboxKit with Zapmail.\n• Two public Zapmail issues need a Support reply.\n\n(Sample brief: connect the sheet to see real briefs.)' }];
  return { leads, reviews, changes: [], watch, briefs, source: 'demo', fetchedAt: new Date().toISOString() };
}
