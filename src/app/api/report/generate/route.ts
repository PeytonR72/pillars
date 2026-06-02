import { NextRequest, NextResponse } from 'next/server';
import { getLogicalDay } from '@/lib/day';
import { env } from '@/lib/env';
import { generateWeeklyReport } from '@/lib/report-generate';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

// /api/* is excluded from the passphrase proxy, so require the cron secret here too
// (?secret=... or Authorization: Bearer ...).
export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const secret =
    url.searchParams.get('secret') ?? req.headers.get('authorization')?.replace('Bearer ', '');
  if (secret !== env.cronSecret()) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const force = url.searchParams.get('force') === '1';
  const today = getLogicalDay(new Date(), env.appTimezone());
  const result = await generateWeeklyReport(today, { force });
  return NextResponse.json(result);
}
