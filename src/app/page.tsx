import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getLogicalDay, addDays } from '@/lib/day';
import { env } from '@/lib/env';
import { getPillars, getRatingsSince, getRatingsForDay, isOnboarded } from '@/lib/queries';
import { currentStreak, average, trend, sparklineData } from '@/lib/metrics';
import { PillarCard } from '@/components/PillarCard';

export const dynamic = 'force-dynamic';

const SPARK_DAYS = 14;

function partsInTz(tz: string) {
  const now = new Date();
  const hour = Number(
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: false }).format(now),
  );
  const date = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now);
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return { date, greeting };
}

export default async function Dashboard() {
  if (!(await isOnboarded())) redirect('/onboarding');

  const tz = env.appTimezone();
  const pillars = await getPillars();
  const today = getLogicalDay(new Date(), tz);
  const { date, greeting } = partsInTz(tz);

  const since = addDays(today, -(SPARK_DAYS + 14));
  const ratings = await getRatingsSince(since);
  const loggedToday = (await getRatingsForDay(today)).length;
  const checkedInToday = loggedToday > 0;

  return (
    <main className="px-5 py-8 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        {/* top bar */}
        <header className="rise mb-7 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="h-7 w-7 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 32% 28%, #ffd2a6, #ff8a3d 45%, #ff2d75 90%)',
                boxShadow: '0 0 18px -2px rgba(255,90,120,0.55)',
              }}
            />
            <span className="font-display text-lg font-semibold tracking-tight">Pillars</span>
          </div>
          <Link href="/reports" className="btn-ghost px-3.5 py-1.5 text-sm">
            Weekly reports →
          </Link>
        </header>

        {/* greeting + tonight */}
        <section className="mb-4 grid gap-4 sm:grid-cols-3">
          <div className="glass rise sm:col-span-2 p-6 sm:p-8" style={{ animationDelay: '.05s' }}>
            <p className="text-sm text-[color:var(--text-faint)]">{date}</p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-[2.6rem] sm:leading-[1.05]">
              {greeting}.
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[color:var(--text-muted)]">
              Five pillars, one honest minute.{' '}
              {checkedInToday
                ? "Tonight is logged — revise it any time before the 3am cutoff."
                : 'Tonight is still open. Rate where you really landed.'}
            </p>
          </div>

          <div
            className="glass rise flex flex-col justify-between p-6"
            style={{ animationDelay: '.1s' }}
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--text-faint)]">
                Tonight
              </p>
              <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
                {checkedInToday ? 'Logged ✓' : `${loggedToday}/5`}
              </p>
              <p className="mt-1 text-xs text-[color:var(--text-muted)]">
                {checkedInToday ? 'all five rated' : 'pillars rated today'}
              </p>
            </div>
            <Link
              href="/checkin"
              className={`mt-5 inline-flex items-center justify-center px-4 py-3 text-sm ${
                checkedInToday ? 'btn-ghost' : 'btn-primary'
              }`}
            >
              {checkedInToday ? 'Revise tonight' : "Begin tonight's check-in"} →
            </Link>
          </div>
        </section>

        {/* pillar bento: 3 up top, 2 wider below */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          {pillars.map((p, i) => {
            const mine = ratings
              .filter((r) => r.pillarId === p.id)
              .map((r) => ({ day: r.day, score: r.score }));
            return (
              <div
                key={p.id}
                className={`rise h-full ${i < 3 ? 'lg:col-span-2' : 'lg:col-span-3'}`}
                style={{ animationDelay: `${0.15 + i * 0.06}s` }}
              >
                <PillarCard
                  pillar={p}
                  streak={currentStreak(mine, p.goal, today)}
                  average={average(mine, 7, today)}
                  trend={trend(mine, today)}
                  points={sparklineData(mine, SPARK_DAYS, today)}
                />
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}
