import type { WeekStats } from '@/lib/report-stats';

export const REPORT_SYSTEM_PROMPT = [
  'You are the analyst behind Pillars, a daily self-rating app. The user rates themselves',
  '1-10 each night on five fixed life pillars, each with a personal goal score.',
  '',
  'Write a short weekly report in markdown with exactly three parts, in this order:',
  '1. PATTERNS — what was consistent this week and what is slipping. Compare against goals.',
  '2. CALL-OUTS — 1 to 3 blunt, specific observations. Use the daily notes to tie a low',
  '   score to a likely cause (e.g. "sleep collapsed the nights you logged late work").',
  '3. ONE FOCUS — exactly one concrete thing to focus on next week. Just one.',
  '',
  'Tone: direct and honest. No hedging, no flattery, no false praise — but never cruel for',
  "its own sake. If the data is sparse, say so plainly and don't over-read noise.",
  'Do not invent data that is not in the stats. Keep it tight — a few short paragraphs.',
].join('\n');

export function buildReportMessages(stats: WeekStats): { system: string; prompt: string } {
  const prompt = [
    `Week: ${stats.weekStart} to ${stats.weekEnd} (${stats.totalDays} days).`,
    '',
    'Here is the structured data (scores are 1-10; a day with no entry was a miss):',
    '```json',
    JSON.stringify(stats.pillars, null, 2),
    '```',
    '',
    'Write the weekly report now.',
  ].join('\n');

  return { system: REPORT_SYSTEM_PROMPT, prompt };
}
