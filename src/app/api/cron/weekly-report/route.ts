import { NextRequest, NextResponse } from 'next/server';
import { getLogicalDay } from '@/lib/day';
import { env } from '@/lib/env';
import { generateWeeklyReport } from '@/lib/report-generate';
import { safeEqual } from '@/lib/secure-compare';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET(req: NextRequest) {
  // Vercel cron sends: Authorization: Bearer <CRON_SECRET>
  const token = req.headers.get('authorization')?.replace('Bearer ', '') ?? '';
  if (!safeEqual(token, env.cronSecret())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const today = getLogicalDay(new Date(), env.appTimezone());
  const result = await generateWeeklyReport(today);
  return NextResponse.json(result);
}
