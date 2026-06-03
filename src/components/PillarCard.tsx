import type { Pillar } from '@/lib/types';
import type { Trend, SparkPoint } from '@/lib/metrics';
import { Sparkline } from '@/components/Sparkline';
import { hueFor } from '@/lib/pillar-hues';

const TREND_GLYPH: Record<Exclude<Trend, null>, string> = { up: '↑', down: '↓', flat: '→' };

export function PillarCard({
  pillar,
  streak,
  average,
  trend,
  points,
}: {
  pillar: Pillar;
  streak: number;
  average: number | null;
  trend: Trend;
  points: SparkPoint[];
}) {
  const hue = hueFor(pillar.position);

  return (
    <div
      className="tile flex h-full flex-col gap-4 p-5"
      style={{ ['--a']: hue.a, ['--b']: hue.b } as React.CSSProperties}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          {pillar.emoji ? <span className="text-xl leading-none">{pillar.emoji}</span> : null}
          <span className="font-display text-[15px] font-semibold tracking-tight">{pillar.name}</span>
        </div>
        <span
          className="chip px-2.5 py-1 text-xs font-medium"
          style={streak > 0 ? { color: hue.bar } : { color: 'var(--text-faint)' }}
        >
          {streak > 0 ? `🔥 ${streak}` : '— broken'}
        </span>
      </div>

      <div className="flex items-end gap-2">
        <span className="font-display text-[2.75rem] font-semibold leading-[0.9] tracking-tight">
          {average === null ? '—' : average.toFixed(1)}
        </span>
        <span className="mb-1 text-xs text-[color:var(--text-faint)]">
          avg · 7d{trend ? ` ${TREND_GLYPH[trend]}` : ''}
        </span>
      </div>

      <Sparkline points={points} color={hue.bar} />

      <div className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--text-faint)]">
        goal {pillar.goal}
      </div>
    </div>
  );
}
