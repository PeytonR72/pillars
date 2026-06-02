import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getLogicalDay, addDays } from '@/lib/day';
import { env } from '@/lib/env';
import { getPillars, getRatingsSince, getRatingsForDay, isOnboarded } from '@/lib/queries';
import { currentStreak, average, trend, sparklineData } from '@/lib/metrics';
import { PillarCard } from '@/components/PillarCard';

export const dynamic = 'force-dynamic';

const SPARK_DAYS = 14;

export default async function Dashboard() {
  if (!(await isOnboarded())) redirect('/onboarding');

  const pillars = await getPillars();
  const today = getLogicalDay(new Date(), env.appTimezone());

  // Pull enough history for sparkline + trend (needs ~2 weeks back from window start).
  const since = addDays(today, -(SPARK_DAYS + 14));
  const ratings = await getRatingsSince(since);
  const checkedInToday = (await getRatingsForDay(today)).length > 0;

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Pillars</h1>
          <Link href="/reports" className="text-sm text-neutral-400 hover:text-neutral-200">
            Reports →
          </Link>
        </div>

        {!checkedInToday && (
          <Link
            href="/checkin"
            className="block mb-6 rounded-xl bg-emerald-600 text-center px-4 py-3 font-medium"
          >
            Do tonight’s check-in →
          </Link>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {pillars.map((p) => {
            const mine = ratings
              .filter((r) => r.pillarId === p.id)
              .map((r) => ({ day: r.day, score: r.score }));
            return (
              <PillarCard
                key={p.id}
                pillar={p}
                streak={currentStreak(mine, p.goal, today)}
                average={average(mine, 7, today)}
                trend={trend(mine, today)}
                points={sparklineData(mine, SPARK_DAYS, today)}
              />
            );
          })}
        </div>

        {checkedInToday && (
          <Link
            href="/checkin"
            className="block mt-6 text-center text-sm text-neutral-400 hover:text-neutral-200"
          >
            Revise tonight’s entry
          </Link>
        )}
      </div>
    </main>
  );
}
