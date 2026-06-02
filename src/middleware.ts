import { NextRequest, NextResponse } from 'next/server';
import { evaluateAuth, AUTH_COOKIE } from '@/lib/auth';
import { env } from '@/lib/env';

export function middleware(req: NextRequest) {
  const result = evaluateAuth(
    {
      cookie: req.cookies.get(AUTH_COOKIE)?.value ?? null,
      keyParam: req.nextUrl.searchParams.get('key'),
      pathname: req.nextUrl.pathname,
    },
    env.appPassphrase(),
  );

  if (result.action === 'allow') return NextResponse.next();

  if (result.action === 'set-cookie') {
    const url = req.nextUrl.clone();
    url.searchParams.delete('key');
    url.pathname = result.redirectTo;
    const res = NextResponse.redirect(url);
    res.cookies.set(AUTH_COOKIE, env.appPassphrase(), {
      httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = '/login';
  loginUrl.search = '';
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)'],
};
