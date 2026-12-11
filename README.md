# Radar

Market intelligence for Zapmail. One sign-in page shows who is choosing a cold email provider right now, what people say about Zapmail in public, how competitors position themselves, and what changed on their sites.

![Overview](docs/overview.png)

## What it does

| Screen | For |
|---|---|
| **Overview** | Hot leads, reputation alerts, posts per day, the daily brief, competitor pulse |
| **Leads** | Every scored post from X and Reddit. Read → copy the suggested reply → open the post → mark it Replied, In DM or Not relevant (writes back to the sheet) |
| **Reputation** | Public Zapmail problems routed to Support |
| **Competitors** | Website changes with the exact lines, mentions and sentiment by company, what each pricing page says today |
| **Reviews** | Trustpilot and G2 ratings, negative-review share and complaint themes per product |
| **Briefs** | Archive of the daily brief and the weekly summary |

⌘K (Ctrl+K on Windows) opens search and quick actions anywhere.

## How it fits together

```
n8n (Google Cloud VM)            Google Sheet "Review Radar v2"          This app (Vercel)
X search every 2h      ─┐        Social · Reviews · Watchlist            Reads the sheet every minute
Reddit via F5Bot       ─┼──────▶ Competitor Changes · Briefs  ◀────────▶ Writes Status back
Competitor watch 08:00 ─┤                                                 Google sign-in, allow-list
Briefs 15:00 / Mon     ─┘
```

The sheet stays the single source of truth, so the automations and the app never get out of step.

## Run it locally

```bash
npm install
cp .env.example .env.local      # then set DEMO_MODE=1 and AUTH_DISABLED=1 for a quick look
npm run dev
```

With `DEMO_MODE=1` the app shows a bundled snapshot of public posts and reviews. `AUTH_DISABLED=1` only works together with `DEMO_MODE=1`, so it can never expose the real sheet.

## Deploy

See [SETUP.md](SETUP.md) for the step-by-step guide (service account, Google sign-in, Vercel).

## Security

- Every page and server action requires a Google account on the allow-list (`ALLOWED_EMAILS`, `ALLOWED_DOMAINS`) with a verified email.
- The service-account key lives only in server environment variables and never reaches the browser.
- Status updates find the lead by ID, never by row number, and accept only fixed values.
- Public sources only. Names and links come from what people posted publicly; nothing is looked up across sites.
