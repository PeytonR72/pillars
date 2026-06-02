import { redirect } from 'next/navigation';
import { isOnboarded } from '@/lib/queries';
import { saveOnboarding } from '@/app/actions/onboarding';

export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  if (await isOnboarded()) redirect('/');

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-semibold mb-1">Set up your 5 pillars</h1>
        <p className="text-sm text-neutral-400 mb-6">
          Name each pillar and set the score that counts as a good day (your streak goal).
          These are permanent.
        </p>
        <form action={saveOnboarding} className="space-y-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                name={`emoji-${i}`} maxLength={2} placeholder="🏋️"
                className="w-12 text-center rounded-lg bg-neutral-900 border border-neutral-700 py-2"
              />
              <input
                name={`name-${i}`} required placeholder={`Pillar ${i + 1}`}
                className="flex-1 rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2"
              />
              <label className="text-xs text-neutral-400">goal</label>
              <input
                name={`goal-${i}`} type="number" min={1} max={10} defaultValue={7}
                className="w-16 rounded-lg bg-neutral-900 border border-neutral-700 px-2 py-2"
              />
            </div>
          ))}
          <button className="w-full rounded-lg bg-emerald-600 px-3 py-2 font-medium">
            Start tracking
          </button>
        </form>
      </div>
    </main>
  );
}
