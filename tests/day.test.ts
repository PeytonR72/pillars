import { describe, it, expect } from 'vitest';
import { getLogicalDay, addDays, weekdayOf, completedWeekRange } from '@/lib/day';

const TZ = 'America/New_York'; // EDT (UTC-4) in June 2026

describe('getLogicalDay (3am rollover)', () => {
  it('11:59pm counts as the same calendar day', () => {
    expect(getLogicalDay(new Date('2026-06-02T03:59:00Z'), TZ)).toBe('2026-06-01');
  });
  it('12:30am still counts as the previous day', () => {
    expect(getLogicalDay(new Date('2026-06-02T04:30:00Z'), TZ)).toBe('2026-06-01');
  });
  it('2:59am still counts as the previous day', () => {
    expect(getLogicalDay(new Date('2026-06-02T06:59:00Z'), TZ)).toBe('2026-06-01');
  });
  it('3:01am rolls over to the new day', () => {
    expect(getLogicalDay(new Date('2026-06-02T07:01:00Z'), TZ)).toBe('2026-06-02');
  });
});

describe('addDays / weekdayOf', () => {
  it('adds and subtracts days across month boundaries', () => {
    expect(addDays('2026-06-01', -1)).toBe('2026-05-31');
    expect(addDays('2026-01-04', -6)).toBe('2025-12-29');
  });
  it('weekdayOf returns 0 for Sunday', () => {
    expect(weekdayOf('2026-01-04')).toBe(0); // 2026-01-04 is a Sunday
  });
});

describe('completedWeekRange', () => {
  it('on a Monday returns the just-finished Mon..Sun', () => {
    expect(completedWeekRange('2026-01-05')).toEqual({ start: '2025-12-29', end: '2026-01-04' });
  });
  it('on a Sunday returns the PREVIOUS full week (today is not sealed yet)', () => {
    expect(completedWeekRange('2026-01-04')).toEqual({ start: '2025-12-22', end: '2025-12-28' });
  });
});
