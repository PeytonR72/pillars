'use client';

export function NumberPad({
  value,
  onPick,
  accent,
}: {
  value: number | null;
  onPick: (n: number) => void;
  accent: string;
}) {
  return (
    <div className="grid grid-cols-5 gap-2.5">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
        const active = value === n;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onPick(n)}
            className="aspect-square rounded-2xl font-display text-lg font-semibold transition duration-200"
            style={
              active
                ? {
                    background: `linear-gradient(160deg, ${accent}, ${accent}aa)`,
                    color: '#0b0b0d',
                    boxShadow: `0 0 26px -4px ${accent}`,
                    border: '1px solid transparent',
                  }
                : {
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                  }
            }
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}
