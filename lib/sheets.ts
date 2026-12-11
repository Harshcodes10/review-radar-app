import 'server-only';
import { google } from 'googleapis';
import { unstable_cache, revalidateTag } from 'next/cache';
import type { Dataset, Lead, Review, Change, WatchPage, Brief } from './types';
import { demoData } from './demo';
import { pageHeadline } from './headline';

const TABS = ['Social', 'Reviews', 'Competitor Changes', 'Watchlist', 'Briefs'] as const;

export const isDemo = () => process.env.DEMO_MODE === '1' || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY;

function client() {
  const key = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  const auth = new google.auth.JWT({ email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, key, scopes: ['https://www.googleapis.com/auth/spreadsheets'] });
  return google.sheets({ version: 'v4', auth });
}

type Row = Record<string, string>;
function toRows(values: string[][] | undefined | null): { rows: Row[]; header: string[] } {
  if (!values || !values.length) return { rows: [], header: [] };
  const header = values[0].map(h => String(h).trim());
  const rows = values.slice(1).map(v => Object.fromEntries(header.map((h, i) => [h, v[i] == null ? '' : String(v[i])])));
  return { rows, header };
}
const num = (v: string) => { const n = Number(String(v).replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };

function parse(values: Record<string, string[][]>): Dataset {
  const social = toRows(values.Social).rows;
  const leads: Lead[] = social.map((r, i) => ({
    id: r['ID'], row: i + 2, platform: r['Platform'], product: r['Product mentioned'], market: r['Market'],
    postedBy: r['Posted by'], profileLink: r['Profile link'], postLink: r['Post link'], date: r['Date'], snippet: r['Snippet'],
    intent: r['Intent'] || 'Other', sentiment: r['Sentiment'], theme: r['Theme'], urgency: r['Urgency'], reply: r['Suggested reply'],
    status: r['Status'] || 'New', owner: r['Owner'], notes: r['Notes'], score: num(r['Lead score']),
    role: r['Role'] || '', company: r['Company'] || '', website: r['Website'] || '',
    followers: r['Followers'] ? num(r['Followers']) : null, bio: r['Bio'] || ''
  })).filter(l => l.id);
  const reviews: Review[] = toRows(values.Reviews).rows.map(r => ({
    id: r['ID'], product: r['Product'], ours: /yes/i.test(r['Ours?']), source: r['Source'], postedBy: r['Posted by'], details: r['Reviewer details'],
    profileLink: r['Profile link'], reviewLink: r['Review link'], date: r['Date'], rating: num(r['Rating']), text: r['Review text'],
    theme: r['Theme'], sentiment: r['Sentiment'], intent: r['Intent'], churnRisk: r['Churn risk'], summary: r['Summary']
  })).filter(r => r.id);
  const changes: Change[] = toRows(values['Competitor Changes']).rows.map(r => ({
    date: r['Date'], competitor: r['Competitor'], page: r['Page'], url: r['URL'], type: r['Change type'], impact: num(r['Impact (1-10)']),
    what: r['What changed'], why: r['Why it matters'], response: r['Suggested response'], added: r['Lines added'] || '', removed: r['Lines removed'] || ''
  })).filter(c => c.date).reverse();
  const watch: WatchPage[] = toRows(values.Watchlist).rows.map(r => ({
    company: r['Competitor'], page: r['Page'], url: r['URL'], headline: pageHeadline(r['Competitor'], firstLine(r['Last text'])), checked: r['Last checked'],
    status: r['Last status'], active: /yes/i.test(r['Active'])
  })).filter(w => w.url);
  const briefs: Brief[] = toRows(values.Briefs).rows.map(r => ({ date: r['Date'], market: r['Market'], headline: r['Headline'], text: r['Full brief'] }))
    .filter(b => b.date).reverse();
  return { leads, reviews, changes, watch, briefs, source: 'sheet', fetchedAt: new Date().toISOString() };
}
function firstLine(t: string) {
  return String(t || '').split('\n')[0].trim().replace(/\s*Skip to (main )?content.*$/i, '').slice(0, 160);
}


const fetchSheet = unstable_cache(async (): Promise<Dataset> => {
  const res = await client().spreadsheets.values.batchGet({
    spreadsheetId: process.env.SHEET_ID,
    ranges: TABS.map(t => `'${t}'!A1:Z`),
    valueRenderOption: 'FORMATTED_VALUE'
  });
  const values: Record<string, string[][]> = {};
  (res.data.valueRanges || []).forEach((vr, i) => { values[TABS[i]] = (vr.values || []) as string[][]; });
  return parse(values);
}, ['radar-sheet'], { revalidate: 60, tags: ['sheet'] });

/** "User is asking for…" → "Asking for…", "A user asks…" → "Asks…". Display only; the sheet is unchanged. */
export function tidy(s: string) {
  const t = String(s || '').replace(/^(?:a |the )?(?:user|author|cold emailer|founder)\s+(?:is\s+)?/i, '').trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}
export async function getData(): Promise<Dataset> {
  const ds = isDemo() ? demoData() : await fetchSheet();
  return { ...ds, leads: ds.leads.map(l => ({ ...l, snippet: tidy(l.snippet) })) };
}

/** Update Status and, optionally, Owner for one lead, located by its ID (never by a stale row number). */
export async function updateLead(id: string, fields: { status?: string; owner?: string }) {
  if (isDemo()) return { ok: true, demo: true };
  const sheets = client();
  const sid = process.env.SHEET_ID!;
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: sid, range: `'Social'!A1:Z` });
  const values = (res.data.values || []) as string[][];
  const header = (values[0] || []).map(String);
  const idCol = header.indexOf('ID');
  const rowIdx = values.findIndex((r, i) => i > 0 && r[idCol] === id);
  if (idCol < 0 || rowIdx < 1) throw new Error('Lead not found in the sheet');
  const col = (name: string) => { const i = header.indexOf(name); if (i < 0) throw new Error(`Column "${name}" missing`); return String.fromCharCode(65 + i); };
  const data: { range: string; values: string[][] }[] = [];
  if (fields.status !== undefined) data.push({ range: `'Social'!${col('Status')}${rowIdx + 1}`, values: [[fields.status]] });
  if (fields.owner !== undefined) data.push({ range: `'Social'!${col('Owner')}${rowIdx + 1}`, values: [[fields.owner]] });
  if (data.length) await sheets.spreadsheets.values.batchUpdate({ spreadsheetId: sid, requestBody: { valueInputOption: 'RAW', data } });
  revalidateTag('sheet');
  return { ok: true };
}
