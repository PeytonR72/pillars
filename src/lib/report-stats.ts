import type { Pillar, Rating } from '@/lib/types';
import { addDays } from '@/lib/day';

export type PillarWeekStats = {
  name: string;
  goal: number;
  average: number | null;
  loggedDays: number;
  missedDays: number;
  goalHits: number;
  best: { day: string; score: number } | null;
  worst: { day: string; score: number } | null;
  entries: { day: string; score: number; note: string | null }[];
};

export type WeekStats = {
  weekStart: string;
  weekEnd: string;
  totalDays: number;
  pillars: PillarWeekStats[];
};

function daysInRange(start: string, end: string): number {
  let n = 1;
  let cursor = start;
  while (cursor < end) {
    cursor = addDays(cursor, 1);
    n++;
  }
  return n;
}

export function buildWeekStats(
  pillars: Pillar[], ratings: Rating[], weekStart: string, weekEnd: string,
): WeekStats {
  const totalDays = daysInRange(weekStart, weekEnd);

  const pillarStats = pillars
    .slice()
    .sort((a, b) => a.position - b.position)
    .map<PillarWeekStats>((pillar) => {
      const entries = ratings
        .filter((r) => r.pillarId === pillar.id && r.day >= weekStart && r.day <= weekEnd)
        .sort((a, b) => a.day.localeCompare(b.day))
        .map((r) => ({ day: r.day, score: r.score, note: r.note }));

      const scores = entries.map((e) => e.score);
      const average = scores.length
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : null;

      const best = entries.reduce<{ day: string; score: number } | null>(
        (acc, e) => (acc === null || e.score > acc.score ? { day: e.day, score: e.score } : acc),
        null,
      );
      const worst = entries.reduce<{ day: string; score: number } | null>(
        (acc, e) => (acc === null || e.score < acc.score ? { day: e.day, score: e.score } : acc),
        null,
      );

      return {
        name: pillar.name,
        goal: pillar.goal,
        average,
        loggedDays: entries.length,
        missedDays: totalDays - entries.length,
        goalHits: scores.filter((s) => s >= pillar.goal).length,
        best,
        worst,
        entries,
      };
    });

  return { weekStart, weekEnd, totalDays, pillars: pillarStats };
}
