'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getLogicalDay } from '@/lib/day';
import { env } from '@/lib/env';
import { getPillars, upsertCheckin } from '@/lib/queries';

export async function saveCheckin(
  items: { pillarId: string; score: number; note: string | null }[],
) {
  const pillars = await getPillars();
  if (items.length !== pillars.length) {
    throw new Error('Every pillar must be rated.');
  }
  if (items.some((i) => i.score < 1 || i.score > 10)) {
    throw new Error('Scores must be between 1 and 10.');
  }

  const day = getLogicalDay(new Date(), env.appTimezone());
  await upsertCheckin(day, items);
  revalidatePath('/');
  redirect('/');
}
