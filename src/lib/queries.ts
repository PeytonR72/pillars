import 'server-only';
import { supabaseAdmin } from '@/lib/supabase';
import type { Pillar, Rating, WeeklyReport } from '@/lib/types';

function mapPillar(row: any): Pillar {
  return { id: row.id, name: row.name, goal: row.goal, position: row.position, emoji: row.emoji };
}
function mapRating(row: any): Rating {
  return { pillarId: row.pillar_id, day: row.day, score: row.score, note: row.note };
}
function mapReport(row: any): WeeklyReport {
  return {
    id: row.id, weekStart: row.week_start, weekEnd: row.week_end,
    content: row.content, statsJson: row.stats_json, model: row.model,
    generatedAt: row.generated_at,
  };
}

export async function getPillars(): Promise<Pillar[]> {
  const { data, error } = await supabaseAdmin()
    .from('pillars').select('*').order('position');
  if (error) throw error;
  return (data ?? []).map(mapPillar);
}

export async function isOnboarded(): Promise<boolean> {
  return (await getPillars()).length >= 5;
}

export async function savePillars(
  input: { name: string; goal: number; position: number; emoji: string | null }[],
): Promise<void> {
  const { error } = await supabaseAdmin().from('pillars').insert(input);
  if (error) throw error;
}

export async function getRatingsSince(sinceDay: string): Promise<Rating[]> {
  const { data, error } = await supabaseAdmin()
    .from('ratings').select('*').gte('day', sinceDay).order('day');
  if (error) throw error;
  return (data ?? []).map(mapRating);
}

export async function getRatingsBetween(start: string, end: string): Promise<Rating[]> {
  const { data, error } = await supabaseAdmin()
    .from('ratings').select('*').gte('day', start).lte('day', end).order('day');
  if (error) throw error;
  return (data ?? []).map(mapRating);
}

export async function getRatingsForDay(day: string): Promise<Rating[]> {
  const { data, error } = await supabaseAdmin().from('ratings').select('*').eq('day', day);
  if (error) throw error;
  return (data ?? []).map(mapRating);
}

/** Upsert all of one night's ratings atomically (conflict on pillar_id+day -> revise). */
export async function upsertCheckin(
  day: string, items: { pillarId: string; score: number; note: string | null }[],
): Promise<void> {
  const rows = items.map((i) => ({
    pillar_id: i.pillarId, day, score: i.score, note: i.note,
  }));
  const { error } = await supabaseAdmin()
    .from('ratings').upsert(rows, { onConflict: 'pillar_id,day' });
  if (error) throw error;
}

export async function getReportByWeekStart(weekStart: string): Promise<WeeklyReport | null> {
  const { data, error } = await supabaseAdmin()
    .from('reports').select('*').eq('week_start', weekStart).maybeSingle();
  if (error) throw error;
  return data ? mapReport(data) : null;
}

export async function saveReport(input: {
  weekStart: string; weekEnd: string; content: string; statsJson: unknown; model: string;
}): Promise<void> {
  const { error } = await supabaseAdmin().from('reports').upsert(
    {
      week_start: input.weekStart, week_end: input.weekEnd,
      content: input.content, stats_json: input.statsJson, model: input.model,
    },
    { onConflict: 'week_start' },
  );
  if (error) throw error;
}

export async function getReports(): Promise<WeeklyReport[]> {
  const { data, error } = await supabaseAdmin()
    .from('reports').select('*').order('week_start', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapReport);
}

export async function getReportById(id: string): Promise<WeeklyReport | null> {
  const { data, error } = await supabaseAdmin()
    .from('reports').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? mapReport(data) : null;
}
