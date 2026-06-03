'use client';

import { useState, useTransition } from 'react';
import type { Pillar } from '@/lib/types';
import { NumberPad } from '@/components/NumberPad';
import { saveCheckin } from '@/app/actions/checkin';
import { hueFor } from '@/lib/pillar-hues';

type Draft = { score: number | null; note: string };

export function CheckinWizard({
  pillars,
  existing,
}: {
  pillars: Pillar[];
  existing: Record<string, { score: number; note: string | null }>;
}) {
  const [step, setStep] = useState(0);
  const [drafts, setDrafts] = useState<Draft[]>(
    pillars.map((p) => ({
      score: existing[p.id]?.score ?? null,
      note: existing[p.id]?.note ?? '',
    })),
  );
  const [pending, startTransition] = useTransition();
  const reviewing = step >= pillars.length;
  const pillar = pillars[step];
  const hue = hueFor(reviewing ? 1 : pillar.position);

  function setDraft(patch: Partial<Draft>) {
    setDrafts((d) => d.map((x, i) => (i === step ? { ...x, ...patch } : x)));
  }

  function pick(n: number) {
    setDraft({ score: n });
    setTimeout(() => setStep((s) => s + 1), 200); // brief beat, then auto-advance
  }

  function submit() {
    startTransition(() =>
      saveCheckin(
        pillars.map((p, i) => ({
          pillarId: p.id,
          score: drafts[i].score!,
          note: drafts[i].note.trim() || null,
        })),
      ),
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      {/* progress */}
      <div className="mb-8 flex justify-center gap-2">
        {pillars.map((_, i) => (
          <span
            key={i}
            className="h-1.5 rounded-full transition-all duration-300"
            style={
              i < step
                ? { width: '24px', background: hue.bar }
                : i === step
                  ? { width: '24px', background: 'var(--text-faint)' }
                  : { width: '6px', background: 'var(--border-strong)' }
            }
          />
        ))}
      </div>

      {!reviewing ? (
        <div
          className="tile p-7 text-center"
          style={{ ['--a']: hue.a, ['--b']: hue.b } as React.CSSProperties}
        >
          <div className="text-[11px] uppercase tracking-[0.16em] text-[color:var(--text-faint)]">
            Pillar {step + 1} of {pillars.length}
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
            {pillar.emoji ? `${pillar.emoji} ` : ''}
            {pillar.name}
          </h2>

          <div
            className="my-6 font-display text-7xl font-semibold leading-none tracking-tight"
            style={{ color: drafts[step].score != null ? hue.bar : 'var(--text-faint)' }}
          >
            {drafts[step].score ?? '—'}
          </div>

          <NumberPad value={drafts[step].score} onPick={pick} accent={hue.bar} />

          <input
            value={drafts[step].note}
            onChange={(e) => setDraft({ note: e.target.value })}
            placeholder="One line — why? (optional)"
            className="field mt-5 w-full px-4 py-3 text-left text-[15px]"
          />

          <div className="mt-6 flex items-center justify-between text-sm">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
              className="px-2 py-2 text-[color:var(--text-muted)] transition hover:text-white disabled:opacity-30"
            >
              ← Back
            </button>
            <button
              type="button"
              disabled={drafts[step].score === null}
              onClick={() => setStep((s) => s + 1)}
              className="px-2 py-2 text-[color:var(--text-muted)] transition hover:text-white disabled:opacity-30"
            >
              Skip note →
            </button>
          </div>
        </div>
      ) : (
        <div className="glass p-7">
          <h2 className="mb-5 font-display text-xl font-semibold tracking-tight">
            Tonight at a glance
          </h2>
          <ul className="mb-6 space-y-2">
            {pillars.map((p, i) => {
              const h = hueFor(p.position);
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl border px-4 py-3"
                  style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
                >
                  <button type="button" onClick={() => setStep(i)} className="text-left">
                    <span className="font-medium">
                      {p.emoji ? `${p.emoji} ` : ''}
                      {p.name}
                    </span>
                    {drafts[i].note ? (
                      <span className="block text-xs text-[color:var(--text-faint)]">
                        {drafts[i].note}
                      </span>
                    ) : null}
                  </button>
                  <span
                    className="font-display text-xl font-semibold"
                    style={{ color: drafts[i].score != null ? h.bar : 'var(--text-faint)' }}
                  >
                    {drafts[i].score ?? '—'}
                  </span>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={submit}
            disabled={pending || drafts.some((d) => d.score === null)}
            className="btn-primary w-full px-4 py-3.5 text-sm disabled:opacity-50"
          >
            {pending ? 'Saving…' : 'Save tonight ✓'}
          </button>
        </div>
      )}
    </div>
  );
}
