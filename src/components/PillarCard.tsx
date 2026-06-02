import type { Pillar } from '@/lib/types';
import type { Trend, SparkPoint } from '@/lib/metrics';
import { Sparkline } from '@/components/Sparkline';

const TREND_GLYPH: Record<Exclude<Trend, null>, string> = { up: '↑', down: '↓', flat: '→' };

export function PillarCard({
  pillar, streak, average, trend, points,
}: {
  pillar: Pillar;
  streak: number;
  average: number | null;
  trend: Trend;
  points: SparkPoint[];
}) {
  return (
    <div className="rounded-xl bg-neutral-900 border border-neutral-800 p-4">
      <div className="flex justify-between items-baseline mb-2">
        <span className="font-semibold">{pillar.emoji ? `${pillar.emoji} ` : ''}{pillar.name}</span>
        <span className="text-sm text-neutral-300">
          {streak > 0 ? `🔥 ${streak}` : '· broken'}
        </span>
      </div>
      <Sparkline points={points} />
      <div className="mt-2 text-xs text-neutral-500">
        {average === null ? 'no data yet' : `avg ${average.toFixed(1)}`}
        {trend ? ` · ${TREND_GLYPH[trend]}` : ''}
        {` · goal ${pillar.goal}`}
      </div>
    </div>
  );
}
