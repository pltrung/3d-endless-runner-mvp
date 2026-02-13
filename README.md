# 3D Endless Runner Game MVP

Vite + Three.js endless runner (Bubble Rider) with **Supabase** (auth + Postgres) and **Vercel** deployment. Features login (magic link / Google), score submission with basic anti-cheat, and a top-50 leaderboard (all-time and weekly).

## Quick start (local)

1. **Clone and install**
   ```bash
   cd 3d-endless-runner-mvp
   npm install
   ```

2. **Supabase (optional for play, required for leaderboard)**
   - Create a project at [supabase.com](https://supabase.com).
   - In **SQL Editor**, run the contents of `supabase/schema.sql` (creates `profiles`, `runs`, `ghost_runs`, RLS, and `leaderboard_entries` view).
   - In **Authentication → Providers**, enable Email (magic link) and/or Google as needed.
   - In **Project Settings → API**: copy **Project URL** and **anon public** key.

3. **Env**
   - Copy `.env.example` to `.env.local`.
   - Set:
     - `VITE_SUPABASE_URL` = your Project URL
     - `VITE_SUPABASE_ANON_KEY` = your anon key

4. **Run**
   ```bash
   npm run dev
   ```
   Open **http://localhost:5173**. Play works without env; leaderboard and “save score” require Supabase.

## Deploy on Vercel

1. Push this repo to GitHub (or connect your Git provider in Vercel).

2. **New project in Vercel**
   - Import the repo, leave build command as `npm run build`, output directory `dist`.

3. **Environment variables**
   - In Vercel project → Settings → Environment Variables, add:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`  
   Redeploy so the build picks them up.

4. **Supabase**
   - Same as above: run `supabase/schema.sql`, enable Auth providers, add your site URL in Auth URL allowlist if using redirects (e.g. Google).

5. Deploy; the app is static and works with Vercel’s default hosting. `vercel.json` includes an SPA rewrite so routes serve `index.html`.

## Features

- **Auth:** Magic link (email) and Google; logout; display name from profile or email.
- **Runs:** On game over, if logged in, run is validated (min duration 5s, max score 100k, max average speed) and inserted into `runs`.
- **Leaderboard:** Top 50 by score; optional “Weekly” filter; shows rank, username, score, car; highlights current user.
- **Ghost:** `ghost_runs` table with `path_data` (jsonb) is ready for future ghost/replay; no real-time multiplayer.

## Project layout

- `src/main.js` — entry, game loop, screen routing
- `src/game/` — GameState, Player, Track, Bubbles, PowerUps
- `src/scene/SceneManager.js` — Three.js scene, bloom
- `src/ui/screens/` — Start, CarSelect, HowToPlay, PlayingHUD, GameOver, Leaderboard
- `src/lib/supabaseClient.js` — Supabase client
- `src/lib/auth.js` — session, magic link, Google, sign out, display name
- `src/lib/runs.js` — submit run (with validation), fetch leaderboard
- `supabase/schema.sql` — tables, RLS, view, trigger

Build: `npm run build` → `dist/`. No server-side rendering; static hosting only.
