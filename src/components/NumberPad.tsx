'use client';

export function NumberPad({
  value, onPick,
}: { value: number | null; onPick: (n: number) => void }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onPick(n)}
          className={`py-4 rounded-xl text-lg font-semibold transition ${
            value === n
              ? 'bg-emerald-500 text-emerald-950'
              : 'bg-neutral-800 hover:bg-neutral-700'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
