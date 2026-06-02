# Pillars — Design Spec

**Date:** 2026-06-01
**Status:** Approved for planning
**Author:** brainstorming session

## 1. Overview

Pillars is a personal, single-user daily self-rating app. Every night the user rates
themselves 1–10 on 5 fixed life pillars (e.g. Gym, Diet, Focus, Relationship, Sleep).
Over time the app builds a picture of where the user is consistent and where they are
slipping. It has three primary views — a nightly check-in wizard, a dashboard of
streaks and sparklines, and a weekly Claude-powered report that gives brutally honest
pattern analysis.

**Goals**
- Make the nightly check-in a fast, reflective ~30-second ritual.
- Surface consistency vs. slippage at a glance, honestly (real gaps, not smoothed-over zeros).
- Deliver a weekly report with teeth: patterns, blunt call-outs, and one focus for next week.

**Non-goals (v1, deferred by YAGNI):** reminders/push notifications, multi-user/auth,
editing pillars after setup, data export, native mobile app.

## 2. Stack & Architecture

- **Framework:** Next.js 14 App Router, TypeScript, Tailwind CSS.
- **Data:** Supabase (Postgres). No user accounts (single user).
- **AI:** Claude via the **Vercel AI Gateway** using an `"anthropic/claude-…"` model
  string (not a hardcoded provider SDK) — cleaner keys/observability and easy model swaps.
- **Hosting:** Vercel (cron jobs for the weekly report).

**Architectural approach (chosen): Server Components + Server Actions, compute-on-read.**
- Pages are Server Components reading raw `ratings` directly from Supabase.
- The nightly check-in writes via a Server Action.
- All derived metrics (streaks, averages, sparklines, trends) are computed at request
  time from raw rows — **never stored**. Raw `ratings` are the only real state.
- The weekly report is a cron-triggered route handler that calls Claude and writes to a
  `reports` table.

Rationale: minimal moving parts, no client data-fetching library, no cache-invalidation
bugs, one source of truth. At single-user scale (~5 rows/day) recomputation is trivially fast.

*Rejected alternatives:* API routes + client fetching (SWR/React Query) — more plumbing,
overkill for v1; materialized stats table — premature, introduces sync bugs.

### Access protection
"No auth" means no user accounts — but this is personal daily data on a public URL.
A single shared **passphrase gate** is enforced via Next.js middleware against one env
var. No login system; just a wall. Honors "no auth for v1" without publishing the user's
life to anyone with the link.

### Timezone & the logical day
A "day" runs on a **fixed 3am rollover** in the user's local timezone, so late-night
check-ins count for the day that just ended. Timezone is a single `APP_TIMEZONE` env var.

All day logic flows through one helper:

```
getLogicalDay(now): date = (now in APP_TIMEZONE − 3 hours).date
```

This is the single source of truth for "what day is it" and is unit-tested at the
boundaries. Computing in a named timezone (not a fixed UTC offset) makes it DST-safe.

## 3. Data Model (Supabase / Postgres)

### `pillars` — exactly 5 rows, created at onboarding
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| name | text | e.g. "Gym", "Sleep" |
| goal | int (1–10) | streak threshold for this pillar |
| position | int (1–5) | wizard + dashboard order |
| emoji | text null | optional, for cards |
| created_at | timestamptz | |

### `ratings` — one row per pillar per logical day
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| pillar_id | uuid fk → pillars | |
| day | date | logical day (3am cutoff already applied) |
| score | int (1–10) | required |
| note | text null | optional one-liner |
| created_at | timestamptz | |
| | **unique(pillar_id, day)** | one rating per pillar per day; enables upsert to revise tonight until rollover |

A night's check-in = the 5 `ratings` rows sharing a `day`. No `check_ins` parent table.

### `reports` — weekly Claude archive
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| week_start | date | window start (Mon) |
| week_end | date | window end (Sun) |
| content | text | Claude's markdown |
| stats_json | jsonb | the numbers fed to Claude (reproducibility) |
| model | text | e.g. `anthropic/claude-…` |
| generated_at | timestamptz | |

## 4. Behavioral Rules

- **Fixed pillars:** 5 pillars are chosen at onboarding and are permanent. If `pillars`
  has < 5 rows, the app routes to setup; once 5 exist, setup is hidden.
- **No backfill:** Only the current logical day can be rated. A missed night is a
  permanent gap.
- **Streak definition (per pillar):** consecutive logical days where that pillar's
  `score >= goal`. A missed day breaks every pillar's streak; a logged-but-below-goal day
  breaks only that pillar's streak.
- **Averages:** computed over *logged* days only.
- **Goal-hit rate:** a missed day counts as a non-hit (a miss must not flatter consistency).
- **Revising tonight:** upsert on `(pillar_id, day)` is allowed until the 3am rollover;
  after that the day is sealed.

## 5. Views

### 5.1 Onboarding (one-time)
Shown when `pillars` has < 5 rows. User names 5 pillars, sets each one's `goal` (1–10),
optional emoji, in order. Saving creates the 5 `pillars` rows; the app is then "set up."

### 5.2 Check-in (`/checkin`) — one-pillar-at-a-time wizard
- Full screen per pillar in `position` order: pillar name, big 1–10 number pad, optional
  note field.
- Score required to advance (no skipping); tapping a number auto-advances. Progress dots;
  a back arrow revises a previous step.
- After pillar 5, a review screen (all 5 scores + notes) → **Save**.
- Save is a Server Action that upserts all 5 `ratings` for today's logical day in a single
  transaction (never a partial 3-of-5 night).
- If today's check-in already exists, the view opens pre-filled in "revise" mode until the
  3am rollover.
- On save → redirect to dashboard with new numbers live.

### 5.3 Dashboard (`/`) — pillar card grid
- One card per pillar in `position` order, equal weight.
- Each card: name + emoji, current streak (🔥 N; broken/⚠ state at 0), a ~14-day sparkline
  rendering **misses as visual gaps (not zeros)**, 7-day average, trend arrow (this-week
  avg vs last-week avg; "—" until a prior week exists).
- Persistent prompt to do tonight's check-in if it isn't done yet.
- Rendered by a Server Component reading `ratings` directly; metrics computed on read.

### 5.4 Weekly report (`/reports`, `/reports/[id]`)
- `/reports`: reverse-chronological archive of past weekly reports. Empty state (before
  the first report runs) explains when the first report will land.
- `/reports/[id]`: renders one report's markdown plus its week's stat summary.

## 6. Weekly Report Engine

- **Trigger:** Vercel cron → route handler `/api/cron/weekly-report`, **Monday 04:00 in
  `APP_TIMEZONE`** (i.e. after Sunday's 3am logical-day rollover, so Sunday night's
  late check-in is included). Protected by Vercel's cron secret (not publicly invokable).
- **Window:** the just-completed Mon–Sun (7 logical days); the prior week is also pulled
  for trend context.
- **Pipeline:**
  1. Pull the week's `ratings` (scores + notes) and the prior week.
  2. Compute `stats_json` server-side: per-pillar average, goal-hit rate, streak status,
     week-over-week delta, best/worst day, missed days.
  3. Send stats + notes to Claude via AI Gateway with a system prompt enforcing the
     output structure (below).
  4. Store `content` + `stats_json` + `model` in `reports`.
- **Manual path:** a hidden/manual "generate now" entry point reuses the same logic so the
  report can be produced without waiting a week (also used by tests). The scheduled cron is
  the real path.

### Report prompt structure (enforced)
The system prompt instructs Claude to produce, in order:
1. **Patterns** — what's consistent vs. what's slipping this week.
2. **Call-outs** — 1–3 blunt, specific observations that *use the notes* to tie a low
   score to a likely cause.
3. **One focus** — exactly one concrete thing to focus on next week.

Tone: direct, honest, no hedging, no false praise — but not cruel for its own sake. With
sparse data, acknowledge thin data rather than over-reading noise.

## 7. Edge Cases

- **Sparse / first week:** prompt acknowledges thin data; dashboard trend arrows show "—"
  until a prior week exists.
- **Missed days:** permanent gaps; sparklines show gaps; streaks break; averages over
  logged days only; goal-hit rate counts a miss as a non-hit.
- **3am boundary:** all "today" logic via `getLogicalDay`; unit-tested at 11:59pm, 12:30am,
  2:59am, 3:01am.
- **Revising tonight:** upsert until rollover; sealed after 3am.
- **Partial save / double submit:** all 5 rows written in one Server Action transaction.
- **DST shifts:** computing in a named timezone (not fixed UTC offset) keeps the boundary correct.

## 8. Stickiness Rationale

- One-pillar-at-a-time pace makes the nightly check-in a short ritual, not a form.
- Goal-tied streaks create real loss-aversion ("don't break Focus's 9").
- Honest gaps + trend arrows make slipping visible immediately.
- The weekly report is the payoff for a full week of data.
- Optional per-pillar notes give Claude the material to say something that lands — the
  reason to come back and read it.

## 9. Testing

- **Unit:** `getLogicalDay` boundaries; streak computation (break on miss, break on
  below-goal, resume); average + goal-hit-rate with gaps; trend delta.
- **Integration:** Server Action upsert (insert, then revise same day); cron handler
  end-to-end against a seeded week (assert a `reports` row with expected `stats_json`);
  passphrase middleware (blocks without, passes with).
- **Seed script:** generate a few realistic weeks of ratings so the dashboard and a
  manually-triggered report can be eyeballed without waiting.

## 10. Environment Variables

- `APP_TIMEZONE` — IANA timezone for the logical-day / rollover math.
- `APP_PASSPHRASE` — shared passphrase for the middleware gate.
- Supabase URL + key(s).
- AI Gateway credentials (for the `anthropic/claude-…` model string).
- Vercel cron secret (for the weekly-report route).
