# PantryAI — Launch Readiness Checklist (Phase 7)

## 1. Environment & Secrets Security
- [ ] Set `NEXT_PUBLIC_APP_URL` to your production HTTPS domain.
- [ ] Create a production Supabase project and run:
  1. `supabase/migrations/20261230000001_initial_schema.sql`
  2. `supabase/seed.sql`
- [ ] Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (server-only — **never** `NEXT_PUBLIC_`).
- [ ] Configure Google OAuth redirect URL (`https://<domain>/api/auth/callback`) in Supabase Auth settings if enabling Google login.
- [ ] Set `AI_PROVIDER=gemini`, `AI_MODEL=gemini-2.5-flash`, and `AI_API_KEY` (server-only) with a billing/quota alert enabled on your AI provider console.
- [ ] Confirm `.env.local` is gitignored and never committed.

## 2. Digital Book Protection
- [x] Locked chapters (Chapters 2–6) are served strictly via `GET /api/book/chapters/[id]` and are **not** bundled into client JavaScript.
- [x] In production (Supabase enabled), the API enforces an active row in `public.entitlements` for `digital_book` or `bundle`.
- [ ] Optionally upload a formatted PDF edition to a **private** Supabase Storage bucket and issue short-lived signed URLs for entitled users.

## 3. Infrastructure & Cost Guardrails
- [ ] Note: Supabase Free Tier pauses inactive projects after 7 days; upgrade or schedule legitimate monitoring before public paid launch.
- [ ] Note: Vercel Hobby Tier is for non-commercial testing only; migrate to Vercel Pro, Cloudflare, or a low-cost VPS before commercial monetization.
- [ ] Monitor `public.ai_usage_logs` daily during beta to measure actual token usage per active user and tune `FREE_TIER_DAILY_AI_LIMIT`.

## 4. Product & Payment Validation (Before Integrating Gateways)
- [ ] Share the beta with 15–30 real households/students in Algeria.
- [ ] Measure:
  - Do users return within 7 days to cook or check expiring items?
  - Do users prefer the digital book alone, the app, or the bundle?
- [ ] Select payment providers only after demand validation (e.g., local CIB/Edahabia aggregator for Algeria + international processor for diaspora/global).

## 5. Pre-Deploy Commands
```bash
npm run typecheck
npm test
npm run build
```
