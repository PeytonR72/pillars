import { NextRequest, NextResponse } from 'next/server';
import { getLogicalDay } from '@/lib/day';
import { env } from '@/lib/env';
import { generateWeeklyReport } from '@/lib/report-generate';
import { safeEqual } from '@/lib/secure-compare';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

// /api/* is excluded from the passphrase proxy, so authenticate here via the
// Authorization: Bearer <CRON_SECRET> header only — never a query param, which
// would leak the secret into access logs, history, and Referer headers.
export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '') ?? '';
  if (!safeEqual(token, env.cronSecret())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const force = new URL(req.url).searchParams.get('force') === '1';
  const today = getLogicalDay(new Date(), env.appTimezone());
  const result = await generateWeeklyReport(today, { force });
  return NextResponse.json(result);
}
