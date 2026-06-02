import { describe, it, expect } from 'vitest';
import { buildReportMessages, REPORT_SYSTEM_PROMPT } from '@/lib/report-prompt';
import type { WeekStats } from '@/lib/report-stats';

const stats: WeekStats = {
  weekStart: '2025-12-29',
  weekEnd: '2026-01-04',
  totalDays: 7,
  pillars: [
    {
      name: 'Sleep', goal: 8, average: 4, loggedDays: 1, missedDays: 6, goalHits: 0,
      best: { day: '2025-12-29', score: 4 }, worst: { day: '2025-12-29', score: 4 },
      entries: [{ day: '2025-12-29', score: 4, note: 'up till 3am' }],
    },
  ],
};

describe('REPORT_SYSTEM_PROMPT', () => {
  it('enforces the three-part structure and honest tone', () => {
    const p = REPORT_SYSTEM_PROMPT.toLowerCase();
    expect(p).toContain('pattern');
    expect(p).toContain('one focus');
    expect(p).toContain('next week');
    expect(p).toContain('honest');
  });
});

describe('buildReportMessages', () => {
  const { system, prompt } = buildReportMessages(stats);
  it('uses the system prompt', () => {
    expect(system).toBe(REPORT_SYSTEM_PROMPT);
  });
  it('includes the pillar data and notes in the user prompt', () => {
    expect(prompt).toContain('Sleep');
    expect(prompt).toContain('up till 3am');
    expect(prompt).toContain('2025-12-29');
  });
});
