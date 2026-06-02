'use server';

import { redirect } from 'next/navigation';
import { isOnboarded, savePillars } from '@/lib/queries';

export async function saveOnboarding(formData: FormData) {
  if (await isOnboarded()) redirect('/');

  const input = Array.from({ length: 5 }, (_, i) => {
    const name = String(formData.get(`name-${i}`) ?? '').trim();
    const goal = Number(formData.get(`goal-${i}`) ?? 7);
    const emoji = String(formData.get(`emoji-${i}`) ?? '').trim() || null;
    return { name, goal, emoji, position: i + 1 };
  });

  if (input.some((p) => !p.name || p.goal < 1 || p.goal > 10)) {
    throw new Error('Every pillar needs a name and a goal between 1 and 10.');
  }

  await savePillars(input);
  redirect('/');
}
