export type Lead = {
  id: string; row: number; platform: string; product: string; market: string;
  postedBy: string; profileLink: string; postLink: string; date: string; snippet: string;
  intent: string; sentiment: string; theme: string; urgency: string; reply: string;
  status: string; owner: string; notes: string; score: number;
  role: string; company: string; website: string; followers: number | null; bio: string;
};
export type Review = {
  id: string; product: string; ours: boolean; source: string; postedBy: string; details: string;
  profileLink: string; reviewLink: string; date: string; rating: number; text: string;
  theme: string; sentiment: string; intent: string; churnRisk: string; summary: string;
};
export type Change = {
  date: string; competitor: string; page: string; url: string; type: string; impact: number;
  what: string; why: string; response: string; added: string; removed: string;
};
export type WatchPage = { company: string; page: string; url: string; headline: string; checked: string; status: string; active: boolean };
export type Brief = { date: string; market: string; headline: string; text: string };
export type Dataset = { leads: Lead[]; reviews: Review[]; changes: Change[]; watch: WatchPage[]; briefs: Brief[]; source: 'sheet' | 'demo'; fetchedAt: string };
