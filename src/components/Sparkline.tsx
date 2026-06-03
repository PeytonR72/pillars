import type { SparkPoint } from '@/lib/metrics';

// Bars scaled to /10; missed days (score === null) are faint stubs, not zeros.
export function Sparkline({
  points,
  color,
  gapColor = 'rgba(255,255,255,0.07)',
  glow = true,
}: {
  points: SparkPoint[];
  color: string;
  gapColor?: string;
  glow?: boolean;
}) {
  const max = 10;
  return (
    <div className="flex h-9 items-end gap-[3px]">
      {points.map((p) => (
        <div
          key={p.day}
          title={`${p.day}: ${p.score ?? 'missed'}`}
          className="flex-1 rounded-full"
          style={
            p.score === null
              ? { height: '12%', background: gapColor }
              : {
                  height: `${Math.max(12, (p.score / max) * 100)}%`,
                  background: color,
                  ...(glow ? { boxShadow: `0 0 12px -2px ${color}aa` } : {}),
                }
          }
        />
      ))}
    </div>
  );
}
