import { NextRequest, NextResponse } from 'next/server';
import { evaluateAuth, AUTH_COOKIE } from '@/lib/auth';
import { env } from '@/lib/env';

export function proxy(req: NextRequest) {
  const result = evaluateAuth(
    {
      cookie: req.cookies.get(AUTH_COOKIE)?.value ?? null,
      pathname: req.nextUrl.pathname,
    },
    env.appPassphrase(),
  );

  if (result.action === 'allow') return NextResponse.next();

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = '/login';
  loginUrl.search = '';
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)'],
};
