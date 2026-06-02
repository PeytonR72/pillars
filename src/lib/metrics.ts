import { addDays } from '@/lib/day';

type DayScore = { day: string; score: number };

function toMap(ratings: DayScore[]): Map<string, number> {
  return new Map(ratings.map((x) => [x.day, x.score]));
}

export function currentStreak(ratings: DayScore[], goal: number, today: string): number {
  const map = toMap(ratings);
  let cursor = map.has(today) ? today : addDays(today, -1); // today not logged -> still alive
  let streak = 0;
  while (true) {
    const score = map.get(cursor);
    if (score === undefined || score < goal) break;
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function windowScores(ratings: DayScore[], windowDays: number, today: string): number[] {
  const start = addDays(today, -(windowDays - 1));
  return ratings.filter((x) => x.day >= start && x.day <= today).map((x) => x.score);
}

export function average(ratings: DayScore[], windowDays: number, today: string): number | null {
  const scores = windowScores(ratings, windowDays, today);
  if (scores.length === 0) return null;
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(mean * 10) / 10;
}

export function goalHitRate(
  ratings: DayScore[], goal: number, windowDays: number, today: string,
): number {
  const hits = windowScores(ratings, windowDays, today).filter((s) => s >= goal).length;
  return hits / windowDays;
}

export type Trend = 'up' | 'down' | 'flat' | null;

export function trend(ratings: DayScore[], today: string): Trend {
  const thisWeek = average(ratings, 7, today);
  const prevWeek = average(ratings, 7, addDays(today, -7));
  if (prevWeek === null || thisWeek === null) return null;
  const delta = thisWeek - prevWeek;
  if (Math.abs(delta) < 0.05) return 'flat';
  return delta > 0 ? 'up' : 'down';
}

export type SparkPoint = { day: string; score: number | null };

export function sparklineData(ratings: DayScore[], days: number, today: string): SparkPoint[] {
  const map = toMap(ratings);
  const out: SparkPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = addDays(today, -i);
    out.push({ day, score: map.get(day) ?? null });
  }
  return out;
}
