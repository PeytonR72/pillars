import Link from 'next/link';
import { getReports } from '@/lib/queries';

export const dynamic = 'force-dynamic';

function fmt(day: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
    new Date(`${day}T00:00:00`),
  );
}

export default async function ReportsPage() {
  const reports = await getReports();

  return (
    <main className="px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <header className="rise mb-8 flex items-center justify-between">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Weekly reports</h1>
          <Link href="/" className="btn-ghost px-3.5 py-1.5 text-sm">
            ← Dashboard
          </Link>
        </header>

        {reports.length === 0 ? (
          <div className="glass rise p-8 text-center">
            <div
              className="mx-auto mb-4 h-10 w-10 rounded-full"
              style={{
                background: 'radial-gradient(circle at 32% 28%, #b39dff, #6366f1 70%)',
                boxShadow: '0 0 24px -4px rgba(123,131,255,0.6)',
              }}
            />
            <p className="font-display text-lg font-semibold tracking-tight">No reports yet</p>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[color:var(--text-muted)]">
              The first one is written automatically after your first full week, every Monday
              morning. Keep checking in nightly.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {reports.map((r, i) => (
              <li key={r.id} className="rise" style={{ animationDelay: `${i * 0.05}s` }}>
                <Link
                  href={`/reports/${r.id}`}
                  className="glass group flex items-center justify-between px-5 py-4 transition hover:border-[color:var(--border-strong)]"
                >
                  <div>
                    <p className="font-display text-base font-semibold tracking-tight">
                      {fmt(r.weekStart)} – {fmt(r.weekEnd)}
                    </p>
                    <p className="mt-0.5 text-xs text-[color:var(--text-faint)]">Weekly analysis</p>
                  </div>
                  <span className="text-[color:var(--text-faint)] transition group-hover:translate-x-0.5 group-hover:text-white">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
