import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { getReportById } from '@/lib/queries';

export const dynamic = 'force-dynamic';

function fmt(day: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(
    new Date(`${day}T00:00:00`),
  );
}

// Next.js 16: route `params` is async and must be awaited.
export default async function ReportDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReportById(id);
  if (!report) notFound();

  return (
    <main className="px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link href="/reports" className="btn-ghost rise mb-6 inline-flex px-3.5 py-1.5 text-sm">
          ← All reports
        </Link>

        <div className="glass rise p-7 sm:p-9">
          <p className="text-xs uppercase tracking-[0.14em] text-[color:var(--text-faint)]">
            Weekly analysis
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight">
            {fmt(report.weekStart)} – {fmt(report.weekEnd)}
          </h1>
          <p className="mt-1 text-xs text-[color:var(--text-faint)]">{report.model}</p>

          <div className="mt-6 h-px w-full bg-[color:var(--border)]" />

          <article className="prose prose-invert prose-pillars prose-sm mt-6 max-w-none">
            <ReactMarkdown>{report.content}</ReactMarkdown>
          </article>
        </div>
      </div>
    </main>
  );
}
