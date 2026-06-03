import { redirect } from 'next/navigation';
import { isOnboarded } from '@/lib/queries';
import { saveOnboarding } from '@/app/actions/onboarding';
import { PILLAR_HUES } from '@/lib/pillar-hues';

export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  if (await isOnboarded()) redirect('/');

  return (
    <main className="px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-xl">
        <div className="rise mb-8 flex items-center gap-2.5">
          <span
            className="h-7 w-7 rounded-full"
            style={{
              background: 'radial-gradient(circle at 32% 28%, #ffd2a6, #ff8a3d 45%, #ff2d75 90%)',
              boxShadow: '0 0 18px -2px rgba(255,90,120,0.55)',
            }}
          />
          <span className="font-display text-lg font-semibold tracking-tight">Pillars</span>
        </div>

        <h1 className="rise font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Name your five pillars.
        </h1>
        <p className="rise mt-3 max-w-md text-sm leading-relaxed text-[color:var(--text-muted)]">
          Pick five parts of your life worth rating every night, and set the score that counts as a
          good day — your streak goal. These are permanent, so choose well.
        </p>

        <form action={saveOnboarding} className="mt-8 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => {
            const hue = PILLAR_HUES[i % PILLAR_HUES.length];
            return (
              <div
                key={i}
                className="rise tile flex items-center gap-3 p-3.5"
                style={
                  { '--a': hue.a, '--b': hue.b, animationDelay: `${0.05 + i * 0.05}s` } as React.CSSProperties
                }
              >
                <span className="font-display text-sm text-[color:var(--text-faint)] w-5 text-center">
                  {i + 1}
                </span>
                <input
                  name={`emoji-${i}`}
                  maxLength={2}
                  placeholder="✨"
                  aria-label={`Pillar ${i + 1} emoji`}
                  className="field w-12 px-0 py-2.5 text-center text-lg"
                />
                <input
                  name={`name-${i}`}
                  required
                  placeholder={`Pillar ${i + 1}`}
                  className="field flex-1 px-3.5 py-2.5 text-[15px]"
                />
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] uppercase tracking-wider text-[color:var(--text-faint)]">
                    goal
                  </label>
                  <input
                    name={`goal-${i}`}
                    type="number"
                    min={1}
                    max={10}
                    defaultValue={7}
                    className="field w-14 px-2 py-2.5 text-center"
                  />
                </div>
              </div>
            );
          })}

          <button className="btn-primary mt-2 w-full px-4 py-3.5 text-sm">Start tracking →</button>
        </form>
      </div>
    </main>
  );
}
