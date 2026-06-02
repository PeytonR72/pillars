import type { SparkPoint } from '@/lib/metrics';

// Renders bars; missed days (score === null) are shown as faint gaps, not zeros.
export function Sparkline({ points }: { points: SparkPoint[] }) {
  const max = 10;
  return (
    <div className="flex items-end gap-[2px] h-8">
      {points.map((p) => (
        <div
          key={p.day}
          title={`${p.day}: ${p.score ?? 'missed'}`}
          className={`flex-1 rounded-sm ${p.score === null ? 'bg-neutral-800' : 'bg-emerald-500/70'}`}
          style={{ height: p.score === null ? '100%' : `${(p.score / max) * 100}%` }}
        />
      ))}
    </div>
  );
}
