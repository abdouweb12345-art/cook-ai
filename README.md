# PantryAI — Your Smart Kitchen Assistant

An intelligent kitchen assistant for Algeria and Arabic-speaking users (Arabic RTL, French, English), paired with the companion digital guide *"Smart Kitchen: The Practical Guide to Cooking Better, Saving Money, and Reducing Food Waste."*

## Current Status: Phase 2 Complete
- Next.js App Router + TypeScript + Tailwind CSS v4
- Warm organic food-tech design system (cream, olive/sage, terracotta, `IBM Plex Sans Arabic` + `Plus Jakarta Sans`)
- True trilingual RTL/LTR routing via `next-intl` (`/ar` default RTL, `/fr`, `/en`)
- Supabase PostgreSQL migration with Row Level Security (RLS), auto-profile trigger, and atomic AI usage quota helper
- Multilingual pantry staples seed (`supabase/seed.sql`) with Algerian/Arabic/French/English aliases
- Responsive app shell (mirrored desktop sidebar + mobile bottom bar), Landing page, Auth pages, Dashboard, Settings, and Phase 3–6 route foundations

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` (redirects automatically to `/ar`).

### Optional: Connect Supabase (Free Tier)
1. Create a free Supabase project at https://supabase.com.
2. Run `supabase/migrations/20261230000001_initial_schema.sql` in the SQL Editor.
3. Run `supabase/seed.sql` to populate the multilingual staples catalog.
4. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.

Without Supabase env vars, the app runs safely in **Local Preview Mode** so you can inspect the full UI/UX and RTL/LTR layouts at zero cost.

## Security Notes
- Never prefix `SUPABASE_SERVICE_ROLE_KEY` or `AI_API_KEY` with `NEXT_PUBLIC_`.
- Never commit `.env.local`.
- All AI calls (Phase 3+) execute strictly on the server behind a swappable `AIProvider` adapter.
