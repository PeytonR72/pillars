import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { getReportById } from '@/lib/queries';

export const dynamic = 'force-dynamic';

// Next.js 16: route `params` is async and must be awaited.
export default async function ReportDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReportById(id);
  if (!report) notFound();

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
      <div className="max-w-2xl mx-auto">
        <Link href="/reports" className="text-sm text-neutral-400 hover:text-neutral-200">
          ← All reports
        </Link>
        <h1 className="text-2xl font-semibold mt-2 mb-1">
          {report.weekStart} → {report.weekEnd}
        </h1>
        <p className="text-xs text-neutral-500 mb-6">{report.model}</p>
        <article className="prose prose-invert prose-sm max-w-none">
          <ReactMarkdown>{report.content}</ReactMarkdown>
        </article>
      </div>
    </main>
  );
}
