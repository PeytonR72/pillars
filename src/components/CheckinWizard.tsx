'use client';

import { useState, useTransition } from 'react';
import type { Pillar } from '@/lib/types';
import { NumberPad } from '@/components/NumberPad';
import { saveCheckin } from '@/app/actions/checkin';

type Draft = { score: number | null; note: string };

export function CheckinWizard({
  pillars, existing,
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

  function setDraft(patch: Partial<Draft>) {
    setDrafts((d) => d.map((x, i) => (i === step ? { ...x, ...patch } : x)));
  }

  function pick(n: number) {
    setDraft({ score: n });
    setTimeout(() => setStep((s) => s + 1), 180); // brief beat, then auto-advance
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
    <div className="max-w-md mx-auto">
      {/* progress dots */}
      <div className="flex justify-center gap-2 mb-8">
        {pillars.map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full ${
              i < step ? 'bg-emerald-500' : 'bg-neutral-700'
            }`}
          />
        ))}
      </div>

      {!reviewing ? (
        <div>
          <div className="text-center text-xs text-neutral-500 mb-1">
            Pillar {step + 1} of {pillars.length}
          </div>
          <h2 className="text-center text-2xl font-semibold mb-1">
            {pillar.emoji ? `${pillar.emoji} ` : ''}{pillar.name}
          </h2>
          <div className="text-center text-6xl font-bold mb-6">
            {drafts[step].score ?? '—'}
          </div>
          <NumberPad value={drafts[step].score} onPick={pick} />
          <input
            value={drafts[step].note}
            onChange={(e) => setDraft({ note: e.target.value })}
            placeholder="One line — why? (optional)"
            className="mt-4 w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2"
          />
          <div className="flex justify-between mt-6 text-sm">
            <button
              type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)}
              className="px-3 py-2 text-neutral-400 disabled:opacity-30"
            >
              ← Back
            </button>
            <button
              type="button" disabled={drafts[step].score === null}
              onClick={() => setStep((s) => s + 1)}
              className="px-3 py-2 text-neutral-300 disabled:opacity-30"
            >
              Skip note →
            </button>
          </div>
        </div>
      ) : (
        <div>
          <h2 className="text-xl font-semibold mb-4">Tonight at a glance</h2>
          <ul className="space-y-2 mb-6">
            {pillars.map((p, i) => (
              <li key={p.id} className="flex justify-between items-center bg-neutral-900 rounded-lg px-3 py-2">
                <button type="button" onClick={() => setStep(i)} className="text-left">
                  <span className="font-medium">{p.emoji ? `${p.emoji} ` : ''}{p.name}</span>
                  {drafts[i].note ? (
                    <span className="block text-xs text-neutral-500">{drafts[i].note}</span>
                  ) : null}
                </button>
                <span className="text-lg font-semibold">{drafts[i].score ?? '—'}</span>
              </li>
            ))}
          </ul>
          <button
            type="button" onClick={submit} disabled={pending || drafts.some((d) => d.score === null)}
            className="w-full rounded-lg bg-emerald-600 px-3 py-3 font-medium disabled:opacity-50"
          >
            {pending ? 'Saving…' : 'Save tonight ✓'}
          </button>
        </div>
      )}
    </div>
  );
}
