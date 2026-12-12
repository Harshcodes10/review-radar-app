# Setup guide

About 20 minutes. You need the Google Cloud project that runs n8n (`review-radar-harsh`) and a free Vercel account.

## 1. Service account (lets the app read and update the sheet)

1. Google Cloud Console → select project **review-radar-harsh** → **APIs & Services → Library** → enable **Google Sheets API**.
2. **IAM & Admin → Service accounts → Create service account**. Name: `radar-app`. Skip the optional role steps → **Done**.
3. Open the new account → **Keys → Add key → Create new key → JSON**. A file downloads. Keep it private; never commit it.
4. Open the Google Sheet **Review Radar v2** → **Share** → paste the service account email (ends in `iam.gserviceaccount.com`) → **Editor** → untick "Notify people" → **Share**.

## 2. Google sign-in (who can open the app)

1. **APIs & Services → OAuth consent screen**: User type **External** → app name **Radar**, your email as support and developer contact → Save. Under **Audience/Test users** add every email that should sign in (while the app is in Testing mode).
2. **APIs & Services → Credentials → Create credentials → OAuth client ID** → type **Web application**, name **Radar**.
3. Authorized redirect URIs: add `https://<your-vercel-domain>/api/auth/callback/google` (you get the domain in step 3; you can come back and add it) and `http://localhost:3000/api/auth/callback/google` for local use.
4. Copy the **Client ID** and **Client secret**.

## 3. Vercel

1. vercel.com → **Add New → Project** → import **Harshcodes10/review-radar-app**. Framework: Next.js (detected).
2. **Environment Variables** (Production and Preview):

| Name | Value |
|---|---|
| `SHEET_ID` | `1k-_-sw1yZn_6XxxGQsW2YljxQawZQd4ff7heRC_jSqo` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` from the JSON key |
| `GOOGLE_PRIVATE_KEY` | `private_key` from the JSON key, pasted exactly, including `-----BEGIN PRIVATE KEY-----` and the `\n` sequences |
| `AUTH_SECRET` | a random string: run `openssl rand -base64 32` |
| `AUTH_GOOGLE_ID` | OAuth client ID |
| `AUTH_GOOGLE_SECRET` | OAuth client secret |
| `ALLOWED_EMAILS` | comma-separated emails, e.g. `ipkashyap36@gmail.com` |
| `ALLOWED_DOMAINS` | optional, e.g. `outboxlabs.com` to let a whole company in |

Do **not** set `DEMO_MODE` or `AUTH_DISABLED` in Vercel.

3. **Deploy**. Copy the domain (for example `review-radar-app.vercel.app`) and add its callback URL to the OAuth client (step 2.3). Redeploy if you changed variables after the first deploy.

## 4. Check

- Open the domain → **Continue with Google** → you land on Overview with live numbers.
- An email that is not on the list sees "This Google account is not on the access list".
- On Leads, mark a lead **Replied** and check that Status changed in the sheet's Social tab.

## Giving the team access

Add their emails to `ALLOWED_EMAILS` (or their domain to `ALLOWED_DOMAINS`) in Vercel and redeploy. While the OAuth consent screen is in Testing mode, also add them as test users, or publish the consent screen.

## Temporary public view (for a demo or a recording)

1. Vercel → project → **Settings → Environment Variables** → add `PUBLIC_ACCESS_UNTIL` with an end time, for example `2026-12-12T13:00:00+05:30` (India time).
2. **Deployments → ⋯ on the latest → Redeploy** so the change takes effect.
3. Until that time anyone with the link can view the app, read-only: a banner says so, and lead statuses can't be changed. Afterwards the app asks for sign-in again by itself. Delete the variable when you no longer need it.
