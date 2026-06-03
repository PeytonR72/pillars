<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Pillars — Agent Guide

> Runs **Next.js 16 / React 19 / Tailwind v4**. See "Next 16 gotchas" before writing framework code.

## What this is

A personal, **single-user** daily self-rating app. Each night you rate yourself 1–10 on **5 fixed
life pillars** (e.g. Gym, Diet, Focus, Relationship, Sleep). Three surfaces:

- **Check-in** (`/checkin`) — one-pillar-at-a-time wizard, optional one-line note per pillar.
- **Dashboard** (`/`) — per-pillar cards: 🔥 streak, gap-aware sparkline, 7-day avg, trend arrow.
- **Weekly report** (`/reports`) — a Claude-written, brutally-honest pattern analysis, generated
  automatically every Monday via Vercel cron and archived.

The full, authoritative design and rationale live in:
- **Spec:** `docs/superpowers/specs/2026-06-01-pillars-design.md`
- **Plan:** `docs/superpowers/plans/2026-06-01-pillars.md` (written for Next 14 — see gotchas)

## Status (last updated 2026-06-02)

**Complete and on `master`:** the whole app — backend libs, Supabase schema, passphrase gate, all
frontend views (onboarding, check-in, dashboard, reports), the report engine (cron + manual route),
and a seed script. Verified by: `npx tsc --noEmit` clean, **`npm test` = 34 passing**, `npm run build`
succeeds (Turbopack, 9 routes).

**NOT yet done / known gaps:**
- **No end-to-end smoke test against real services.** Everything is verified by typecheck + unit
  tests + build only. Nobody has run it against a live Supabase + AI Gateway yet. Do that first if
  resuming (see "Running it").
- **`README.md` is still the default `create-next-app` boilerplate** — replace it with real setup
  docs (the plan's Task 16 has good content to adapt).
- Integration tests (DB-backed server action / cron handler) were intentionally deferred.

## Stack

- **Next.js 16.2.7** (App Router, `src/` dir, Turbopack), **React 19**, **TypeScript**.
- **Tailwind v4** — CSS-based config, **no `tailwind.config.ts`**. Plugins via `@plugin` in
  `src/app/globals.css` (typography is already wired there for report markdown).
- **Supabase** (Postgres) — server-only, **service-role key**, no user accounts.
- **AI** — Claude via the **Vercel AI Gateway**: `generateText({ model: 'anthropic/...' })` with a
  plain provider/model **string** (do not add `@ai-sdk/anthropic`). `ai` v6.
- **Vitest** for unit tests. **tsx** runs `scripts/seed.ts`.

## Architecture & invariants

**Compute-on-read.** Raw `ratings` rows are the only state. Every derived metric (streak, average,
trend, sparkline, week stats) is computed at request time from raw rows — **never stored**. Don't add
a stats table or cache; at ~5 rows/day recomputation is free and there are no invalidation bugs.

Pages are **Server Components** that read Supabase directly; the nightly write is a **Server Action**;
the weekly report is a **route handler**. No client data-fetching library.

**Domain rules (enforced in `src/lib`, unit-tested — keep them true):**
- **Logical day** = `YYYY-MM-DD` with a **3am rollover** in `APP_TIMEZONE`. All "today" logic goes
  through `getLogicalDay` (`src/lib/day.ts`). Computed in a named TZ, so DST-safe.
- **5 pillars, fixed at onboarding, permanent.** `<5` rows → app routes to `/onboarding`.
- **No backfill.** Only the current logical day can be written; a missed night is a permanent gap.
  You may revise *tonight* (upsert on `(pillar_id, day)`) until the 3am rollover.
- **Streak** (per pillar) = consecutive logical days where `score >= goal`. A miss breaks every
  pillar's streak; a below-goal day breaks only that pillar's.
- **Average** is over *logged* days only. **Goal-hit rate** counts a miss as a non-hit.

## Codebase map

```
src/lib/            pure logic + I/O, all unit-tested where pure
  day.ts            getLogicalDay (3am rollover), addDays, weekdayOf, completedWeekRange
  metrics.ts        currentStreak, average, goalHitRate, trend, sparklineData (+ Trend, SparkPoint)
  report-stats.ts   buildWeekStats — raw rows -> structured stats_json
  report-prompt.ts  REPORT_SYSTEM_PROMPT + buildReportMessages (patterns -> call-outs -> one focus)
  report-generate.ts  generateWeeklyReport — I/O orchestration; calls Claude, persists report
  queries.ts        ALL Supabase access (getPillars, upsertCheckin, saveReport, ...)
  supabase.ts       server-only service-role client factory
  auth.ts           evaluateAuth (pure gate decision) + AUTH_COOKIE
  secure-compare.ts safeEqual — constant-time, length-safe secret comparison
  env.ts            typed env access (throws if a required var is missing)
  types.ts          Pillar, Rating, WeeklyReport
src/proxy.ts        passphrase gate (Next 16 "proxy", NOT middleware.ts)
src/app/
  page.tsx          dashboard            login/page.tsx     passphrase form (POST -> action)
  onboarding/       one-time 5-pillar setup
  checkin/          wizard page          components/CheckinWizard.tsx, NumberPad.tsx
  reports/, reports/[id]/                components/PillarCard.tsx, Sparkline.tsx
  actions/          login.ts, onboarding.ts, checkin.ts ('use server')
  api/cron/weekly-report/route.ts        api/report/generate/route.ts (manual trigger)
supabase/migrations/0001_init.sql        scripts/seed.ts        vercel.json (cron)
tests/*.test.ts                          (day, metrics, report-stats, report-prompt, auth, secure-compare, smoke)
```

## Next 16 / Tailwind v4 gotchas (where the old plan and stale memory bite)

- **Dynamic `params` and `searchParams` are async** — they are Promises. `await` them
  (see `reports/[id]/page.tsx` and `login/page.tsx`). The plan's synchronous `params: { id }` is wrong.
- **Middleware is `src/proxy.ts`**, exporting `proxy(req)` — not `middleware.ts` / `middleware()`.
- **Tailwind v4 has no config file.** Add plugins with `@plugin "..."` in `globals.css`. Don't create
  `tailwind.config.ts`.
- **Middleware/proxy runs full Node.js** on Vercel (Fluid Compute) — `node:crypto` etc. are fine.

## Security model

- **Passphrase gate**: `src/proxy.ts` allows a request only if the `pillars_auth` cookie matches
  `APP_PASSPHRASE` (constant-time via `safeEqual`); otherwise redirects to `/login`. Login is a
  **POST server action** (`actions/login.ts`) that validates the body and sets the cookie
  server-side. **Never** put the secret in a URL/query param (it leaks into logs/history/Referer).
- **Report routes** (`/api/*`, excluded from the gate) authenticate via the
  `Authorization: Bearer <CRON_SECRET>` **header only** — no `?secret=` param.
- **Service-role key is server-only** (`supabase.ts` is `import 'server-only'`). Never import query
  code into a client component. **RLS is intentionally off** for v1 (single user, server-only access
  behind the gate) — keep DB access server-side.

## Running it

1. `cp .env.example .env` and fill: Supabase URL + service-role key, `APP_PASSPHRASE`,
   `AI_GATEWAY_API_KEY`, `CRON_SECRET` (`APP_TIMEZONE`/`REPORT_MODEL` have defaults).
2. Apply schema: run `supabase/migrations/0001_init.sql` in the Supabase SQL editor.
3. `npm install`
4. (optional) `npm run seed` — wipes and loads ~4 weeks of realistic data with gaps.
5. `npm run dev` → open http://localhost:3000, enter the passphrase. Empty DB → `/onboarding`.

Generate a report manually (most recent completed week):
```bash
curl -X POST http://localhost:3000/api/report/generate \
  -H "Authorization: Bearer $CRON_SECRET"   # add ?force=1 to overwrite an existing week
```

**Local TLS gotcha (corporate proxy / antivirus):** if Supabase calls fail with
`TypeError: fetch failed` → `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, a TLS-inspecting proxy/AV is
presenting a cert Node doesn't trust (the browser trusts it via the Windows store). The
`dev`/`start`/`seed`/`db:check` scripts run Node with `--use-system-ca` (via `cross-env`) so it
trusts the Windows cert store. **Vercel is unaffected** (no interception there). Diagnose with
`npm run db:check` — a read-only probe (`scripts/check-db.ts`) that prints the real error.

## Commands

`npm run dev` · `npm run build` · `npm test` · `npm run test:watch` · `npm run seed` ·
`npm run db:check` · `npm run lint`

## Conventions for changes

- Pure logic in `src/lib` is **TDD** — write/extend the Vitest test, then the code. I/O layers
  (queries, actions, pages) are verified via build + manual run, not unit-tested.
- Match the **"Luminous Bento"** design system in `globals.css`: dark canvas + `.app-bg` (aura +
  grain), `.glass` / `.tile` surfaces, screen-blended per-pillar glow driven by `--a`/`--b` from
  `src/lib/pillar-hues.ts` (`hueFor(position)`), `.btn-primary` / `.btn-ghost` / `.field`, `.rise`
  entrance stagger. Type: **Bricolage Grotesque** display (`font-display`) + Geist body. Don't
  reintroduce `bg-neutral-*` / emerald — that was the retired v1 look.
- After changes, the bar to clear is: `npx tsc --noEmit` clean, `npm test` green, `npm run build` ok.
