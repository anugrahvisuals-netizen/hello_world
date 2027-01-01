# NFL — More Than a Game

Next.js App Router showcase migrated from the static prototype (archived in `legacy/`) with a **Neon Postgres** backend for the 32-team directory and persisted visitor favorites.

## Stack

- **Frontend & API:** Next.js 15 (App Router, TypeScript)
- **Database:** Neon Serverless Postgres (`@neondatabase/serverless`)
- **CI:** GitHub Actions (`.github/workflows/ci.yml`)

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Checks Neon Postgres connectivity |
| `GET` | `/api/teams` | Lists teams (`?conference=AFC\|NFC`, `?division=...`, `?q=...`) with favorite counts |
| `GET` | `/api/teams/[abbr]` | Returns a single team by abbreviation with its favorite count |
| `GET` | `/api/favorites` | Returns saved team abbreviations for the current `nfl_visitor_id` HttpOnly cookie |
| `POST` | `/api/favorites` | Saves one team (`{ "abbr": "KC" }`) or syncs multiple (`{ "abbrs": ["KC", "BUF"] }`) |
| `DELETE` | `/api/favorites/[abbr]` | Removes a team from the visitor's favorites |

If `DATABASE_URL` is not configured yet, API routes return `503` (`DB_NOT_CONFIGURED`) and the UI gracefully falls back to `localStorage`.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set your Neon Postgres connection string:
   ```bash
   cp .env.example .env.local
   ```
3. Create the tables and seed all 32 NFL teams:
   ```bash
   npm run db:init
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Deploy to Vercel (with Neon)

1. Import `anugrahvisuals-netizen/hello_world` in [Vercel](https://vercel.com/new).
2. Add the **Neon Postgres** integration (or set `DATABASE_URL` in Project Settings → Environment Variables).
3. Run `npm run db:init` once against the production `DATABASE_URL` (with `DATABASE_URL="..." npm run db:init`) to create tables and seed the 32 teams.
4. Redeploy / push to `main`.
