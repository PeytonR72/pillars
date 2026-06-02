-- Pillars: exactly 5 rows, created at onboarding, permanent.
create table if not exists pillars (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  goal       int  not null check (goal between 1 and 10),
  position   int  not null check (position between 1 and 5),
  emoji      text,
  created_at timestamptz not null default now(),
  unique (position)
);

-- Ratings: one row per pillar per logical day.
create table if not exists ratings (
  id         uuid primary key default gen_random_uuid(),
  pillar_id  uuid not null references pillars(id) on delete cascade,
  day        date not null,
  score      int  not null check (score between 1 and 10),
  note       text,
  created_at timestamptz not null default now(),
  unique (pillar_id, day)
);
create index if not exists ratings_day_idx on ratings (day);

-- Reports: weekly Claude archive.
create table if not exists reports (
  id           uuid primary key default gen_random_uuid(),
  week_start   date not null,
  week_end     date not null,
  content      text not null,
  stats_json   jsonb not null,
  model        text not null,
  generated_at timestamptz not null default now(),
  unique (week_start)
);
