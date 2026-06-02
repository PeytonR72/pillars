import { describe, it, expect } from 'vitest';
import { buildWeekStats } from '@/lib/report-stats';
import type { Pillar, Rating } from '@/lib/types';

const pillars: Pillar[] = [
  { id: 'p1', name: 'Gym', goal: 7, position: 1, emoji: null },
  { id: 'p2', name: 'Sleep', goal: 8, position: 2, emoji: null },
];

// Week: 2025-12-29 (Mon) .. 2026-01-04 (Sun)
const ratings: Rating[] = [
  { pillarId: 'p1', day: '2025-12-29', score: 8, note: 'leg day' },
  { pillarId: 'p1', day: '2025-12-30', score: 6, note: null },
  { pillarId: 'p1', day: '2026-01-04', score: 9, note: 'PR' },
  { pillarId: 'p2', day: '2025-12-29', score: 4, note: 'up till 3am' },
];

describe('buildWeekStats', () => {
  const stats = buildWeekStats(pillars, ratings, '2025-12-29', '2026-01-04');

  it('reports the week window', () => {
    expect(stats.weekStart).toBe('2025-12-29');
    expect(stats.weekEnd).toBe('2026-01-04');
  });

  it('computes per-pillar average over logged days and counts missed days', () => {
    const gym = stats.pillars.find((p) => p.name === 'Gym')!;
    expect(gym.average).toBeCloseTo((8 + 6 + 9) / 3, 5);
    expect(gym.loggedDays).toBe(3);
    expect(gym.missedDays).toBe(4); // 7 - 3
    expect(gym.goalHits).toBe(2);   // 8 and 9 >= 7
  });

  it('captures best and worst day', () => {
    const gym = stats.pillars.find((p) => p.name === 'Gym')!;
    expect(gym.best).toEqual({ day: '2026-01-04', score: 9 });
    expect(gym.worst).toEqual({ day: '2025-12-30', score: 6 });
  });

  it('keeps daily entries with notes for context', () => {
    const sleep = stats.pillars.find((p) => p.name === 'Sleep')!;
    expect(sleep.entries).toContainEqual({ day: '2025-12-29', score: 4, note: 'up till 3am' });
  });
});
