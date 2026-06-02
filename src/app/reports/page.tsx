import Link from 'next/link';
import { getReports } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const reports = await getReports();

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Weekly reports</h1>
          <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">← Dashboard</Link>
        </div>

        {reports.length === 0 ? (
          <p className="text-neutral-400">
            No reports yet. The first one is generated automatically after your first full
            week (Monday morning). Keep checking in nightly.
          </p>
        ) : (
          <ul className="space-y-2">
            {reports.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/reports/${r.id}`}
                  className="block rounded-lg bg-neutral-900 border border-neutral-800 px-4 py-3 hover:border-neutral-700"
                >
                  <span className="font-medium">{r.weekStart} → {r.weekEnd}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
