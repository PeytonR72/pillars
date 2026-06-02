import { describe, it, expect } from 'vitest';
import { currentStreak, average, goalHitRate, trend, sparklineData } from '@/lib/metrics';

const r = (day: string, score: number) => ({ day, score });

describe('currentStreak (consecutive days score >= goal)', () => {
  const days = [r('2026-01-08', 8), r('2026-01-09', 7), r('2026-01-10', 9)];
  it('counts back from today', () => {
    expect(currentStreak(days, 7, '2026-01-10')).toBe(3);
  });
  it('stays alive when today is not logged yet', () => {
    expect(currentStreak(days, 7, '2026-01-11')).toBe(3);
  });
  it('is 0 when today is logged below goal', () => {
    expect(currentStreak([...days, r('2026-01-11', 5)], 7, '2026-01-11')).toBe(0);
  });
  it('breaks on a gap', () => {
    expect(currentStreak([r('2026-01-08', 8), r('2026-01-10', 9)], 7, '2026-01-10')).toBe(1);
  });
});

describe('average (over logged days in window)', () => {
  it('averages logged scores only', () => {
    const days = [r('2026-01-08', 8), r('2026-01-09', 7), r('2026-01-10', 9)];
    expect(average(days, 7, '2026-01-10')).toBe(8);
  });
  it('returns null when no data in window', () => {
    expect(average([], 7, '2026-01-10')).toBeNull();
  });
});

describe('goalHitRate (miss counts as non-hit, denom = window days)', () => {
  it('divides hits by full window length', () => {
    const days = [r('2026-01-10', 9), r('2026-01-09', 7), r('2026-01-08', 5)];
    expect(goalHitRate(days, 7, 7, '2026-01-10')).toBeCloseTo(2 / 7, 5);
  });
});

describe('trend (this-week avg vs prev-week avg)', () => {
  it('is up when this week beats last week', () => {
    const days = [
      r('2026-01-14', 8), r('2026-01-13', 8),
      r('2026-01-06', 6), r('2026-01-05', 6),
    ];
    expect(trend(days, '2026-01-14')).toBe('up');
  });
  it('is null when there is no prior-week data', () => {
    expect(trend([r('2026-01-14', 8)], '2026-01-14')).toBeNull();
  });
});

describe('sparklineData (gap-aware, oldest -> newest)', () => {
  it('emits null for missed days', () => {
    const days = [r('2026-01-08', 8), r('2026-01-10', 9)];
    expect(sparklineData(days, 3, '2026-01-10')).toEqual([
      { day: '2026-01-08', score: 8 },
      { day: '2026-01-09', score: null },
      { day: '2026-01-10', score: 9 },
    ]);
  });
});
