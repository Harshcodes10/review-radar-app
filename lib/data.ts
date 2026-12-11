import type { Dataset, Lead } from './types';

export const PRODUCTS = ['Zapmail', 'Icemail', 'InboxKit', 'Mailpool'] as const;
const DAY = 864e5;
export const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const t = (d: string) => Date.parse(d + (d.length === 10 ? 'T12:00:00+05:30' : ''));
export const daysAgo = (d: string) => Math.max(0, Math.round((Date.now() - t(d)) / DAY));
export const inLastDays = (d: string, n: number) => !!d && Date.now() - t(d) <= n * DAY;

export const isOpen = (l: Lead) => !l.status || l.status === 'New';
export const isSupport = (l: Lead) => l.owner === 'Support';
export const mentions = (l: Lead, p: string) => new RegExp(p, 'i').test(`${l.product} ${l.snippet} ${l.notes}`);
export const handle = (l: Lead) => (l.postedBy || '').split(' ')[0] || 'Unknown';
export const displayName = (l: Lead) => { const m = (l.postedBy || '').match(/\((.+)\)/); return m ? m[1] : ''; };
export const identity = (l: Lead) => [l.role && l.company ? `${l.role}, ${l.company}` : (l.role || l.company), l.followers != null ? `${l.followers.toLocaleString('en-US')} followers` : ''].filter(Boolean).join(' · ');
export const fmtDate = (d: string) => d ? new Date(t(d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : '';

export function overview(ds: Dataset) {
  const week = ds.leads.filter(l => inLastDays(l.date, 7));
  const growth = ds.leads.filter(l => !isSupport(l));
  const hot = growth.filter(l => l.score >= 80 && isOpen(l)).sort(byScore);
  const warm = growth.filter(l => l.score >= 60 && l.score < 80 && isOpen(l)).sort(byScore);
  const reputation = ds.leads.filter(l => isOpen(l) && (isSupport(l) || (mentions(l, 'zapmail') && l.sentiment === 'Negative')) && l.score >= 60).sort(byScore);
  const leadsWeek = week.filter(l => !isSupport(l) && l.score >= 60);
  const answered = leadsWeek.filter(l => !isOpen(l)).length;
  const days = Array.from({ length: 8 }, (_, i) => { const d = new Date(Date.now() + 5.5 * 3600e3 - (7 - i) * DAY).toISOString().slice(0, 10); return { date: d, count: ds.leads.filter(l => l.date === d).length }; });
  const sov = PRODUCTS.map(p => ({ product: p, count: week.filter(l => mentions(l, p)).length, pos: week.filter(l => mentions(l, p) && l.sentiment === 'Positive').length, neg: week.filter(l => mentions(l, p) && l.sentiment === 'Negative').length }));
  const brief = ds.briefs.find(b => !/weekly/i.test(b.market));
  const weekly = ds.briefs.find(b => /weekly/i.test(b.market));
  const changedToday = ds.watch.filter(w => /changed/i.test(w.status));
  const alert = [...hot, ...reputation].filter(l => inLastDays(l.date, 2)).sort(byScore)[0] || hot[0] || null;
  return { week, hot, warm, reputation, leadsWeek, answered, answeredPct: leadsWeek.length ? Math.round(100 * answered / leadsWeek.length) : 0, days, sov, brief, weekly, changedToday, alert };
}
export const byScore = (a: Lead, b: Lead) => b.score - a.score || t(b.date) - t(a.date);
/** Newest day first; within the same day, highest score first. */
export const byNewest = (a: Lead, b: Lead) => t(b.date) - t(a.date) || b.score - a.score;
export type Overview = ReturnType<typeof overview>;

export function reviewStats(ds: Dataset) {
  const yearAgo = Date.now() - 365 * DAY;
  return PRODUCTS.map(p => {
    const all = ds.reviews.filter(r => r.product === p);
    const recent = all.filter(r => t(r.date) >= yearAgo);
    const neg = recent.filter(r => r.sentiment === 'Negative');
    const avg = all.length ? all.reduce((a, r) => a + r.rating, 0) / all.length : 0;
    const themes = Object.entries(neg.reduce<Record<string, number>>((m, r) => { const k = r.theme || 'Other'; m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);
    return { product: p, total: all.length, recent: recent.length, avg, negShare: recent.length ? Math.round(100 * neg.length / recent.length) : 0, neg: neg.length, themes };
  });
}

export const SCHEDULE = [
  { name: 'X search', when: 'Every 2 hours, 08:00–22:00', detail: 'Finds new posts, scores buying intent, sends instant alerts', cron: [8, 10, 12, 14, 16, 18, 20, 22] },
  { name: 'Reddit + Hacker News', when: 'Every 30 minutes', detail: 'Reads F5Bot alerts from Gmail and scores each mention', cron: [] },
  { name: 'Competitor watch', when: 'Daily 08:00', detail: 'Checks 8 homepage and pricing pages, logs exact line changes', cron: [8] },
  { name: 'Review tagger', when: 'Daily 09:00', detail: 'Tags new reviews with theme, sentiment, intent and churn risk', cron: [9] },
  { name: 'Daily brief', when: 'Daily 15:00', detail: 'AI market brief to Growth, saved to the Briefs tab', cron: [15] },
  { name: 'Weekly summary', when: 'Mondays 08:41', detail: 'Scorecard and priorities for founders', cron: [] }
];
export function nextXRun() {
  const h = new Date(Date.now() + 5.5 * 3600e3).getUTCHours();
  const n = SCHEDULE[0].cron.find(c => c > h);
  return n != null ? `${String(n).padStart(2, '0')}:00` : 'tomorrow 08:00';
}
