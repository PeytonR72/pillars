import 'server-only';
import { generateText } from 'ai';
import { env } from '@/lib/env';
import { completedWeekRange } from '@/lib/day';
import { getPillars, getRatingsBetween, getReportByWeekStart, saveReport } from '@/lib/queries';
import { buildWeekStats } from '@/lib/report-stats';
import { buildReportMessages } from '@/lib/report-prompt';

/**
 * Generate (and persist) the weekly report for the completed week ending before `today`.
 * Idempotent: if a report for that week already exists, returns it unchanged unless `force`.
 */
export async function generateWeeklyReport(
  today: string, opts: { force?: boolean } = {},
): Promise<{ weekStart: string; weekEnd: string; created: boolean }> {
  const { start: weekStart, end: weekEnd } = completedWeekRange(today);

  if (!opts.force && (await getReportByWeekStart(weekStart))) {
    return { weekStart, weekEnd, created: false };
  }

  const pillars = await getPillars();
  const ratings = await getRatingsBetween(weekStart, weekEnd);
  const stats = buildWeekStats(pillars, ratings, weekStart, weekEnd);
  const { system, prompt } = buildReportMessages(stats);
  const model = env.reportModel();

  const { text } = await generateText({ model, system, prompt, temperature: 0.7 });

  await saveReport({ weekStart, weekEnd, content: text, statsJson: stats, model });
  return { weekStart, weekEnd, created: true };
}
