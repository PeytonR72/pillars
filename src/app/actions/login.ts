'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { env } from '@/lib/env';
import { AUTH_COOKIE } from '@/lib/auth';
import { safeEqual } from '@/lib/secure-compare';

/**
 * Validates the submitted passphrase from the POST body (never the URL) and, on
 * success, sets the auth cookie server-side. The secret never appears in a query
 * string, so it can't leak into access logs, browser history, or Referer headers.
 */
export async function login(formData: FormData) {
  const key = String(formData.get('key') ?? '');
  if (!safeEqual(key, env.appPassphrase())) {
    redirect('/login?error=1');
  }

  const store = await cookies();
  store.set(AUTH_COOKIE, env.appPassphrase(), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect('/');
}
