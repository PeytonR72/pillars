import type { SparkPoint } from '@/lib/metrics';

// Glowing bars; missed days (score === null) are faint stubs, not zeros.
export function Sparkline({ points, color }: { points: SparkPoint[]; color: string }) {
  const max = 10;
  return (
    <div className="flex items-end gap-[3px] h-10">
      {points.map((p) => (
        <div
          key={p.day}
          title={`${p.day}: ${p.score ?? 'missed'}`}
          className="flex-1 rounded-full"
          style={
            p.score === null
              ? { height: '12%', background: 'rgba(255,255,255,0.07)' }
              : {
                  height: `${Math.max(12, (p.score / max) * 100)}%`,
                  background: `linear-gradient(to top, ${color}33, ${color})`,
                  boxShadow: `0 0 12px -2px ${color}aa`,
                }
          }
        />
      ))}
    </div>
  );
}
