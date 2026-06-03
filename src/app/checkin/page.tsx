import { redirect } from 'next/navigation';
import { getLogicalDay } from '@/lib/day';
import { env } from '@/lib/env';
import { getPillars, getRatingsForDay, isOnboarded } from '@/lib/queries';
import { CheckinWizard } from '@/components/CheckinWizard';

export const dynamic = 'force-dynamic';

export default async function CheckinPage() {
  if (!(await isOnboarded())) redirect('/onboarding');

  const pillars = await getPillars();
  const today = getLogicalDay(new Date(), env.appTimezone());
  const todays = await getRatingsForDay(today);

  const existing: Record<string, { score: number; note: string | null }> = {};
  for (const r of todays) existing[r.pillarId] = { score: r.score, note: r.note };

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <CheckinWizard pillars={pillars} existing={existing} />
    </main>
  );
}
