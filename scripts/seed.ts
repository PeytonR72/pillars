import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
);

const PILLARS = [
  { name: 'Gym', goal: 7, position: 1, emoji: '🏋️' },
  { name: 'Diet', goal: 7, position: 2, emoji: '🥗' },
  { name: 'Focus', goal: 7, position: 3, emoji: '🎯' },
  { name: 'Relationship', goal: 6, position: 4, emoji: '❤️' },
  { name: 'Sleep', goal: 8, position: 5, emoji: '😴' },
];

function isoDay(offsetFromToday: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetFromToday);
  return d.toISOString().slice(0, 10);
}

async function main() {
  // Wipe (dev only)
  await supabase.from('ratings').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('pillars').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  const { data: inserted, error } = await supabase.from('pillars').insert(PILLARS).select();
  if (error) throw error;

  const rows: {
    pillar_id: string; day: string; score: number; note: string | null;
  }[] = [];
  for (let off = -27; off <= 0; off++) {
    // Skip ~1 in 6 days to create realistic gaps (no backfill -> permanent holes)
    if (Math.random() < 0.16) continue;
    for (const p of inserted!) {
      const base = p.name === 'Sleep' ? 4 : p.name === 'Focus' ? 8 : 6;
      const score = Math.max(1, Math.min(10, base + Math.floor(Math.random() * 4) - 1));
      rows.push({
        pillar_id: p.id,
        day: isoDay(off),
        score,
        note: score <= 3 ? 'rough one' : null,
      });
    }
  }
  const { error: rErr } = await supabase.from('ratings').insert(rows);
  if (rErr) throw rErr;

  console.log(`Seeded ${inserted!.length} pillars and ${rows.length} ratings.`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
