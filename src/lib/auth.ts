import { safeEqual } from '@/lib/secure-compare';

export const AUTH_COOKIE = 'pillars_auth';

type AuthInput = { cookie: string | null; pathname: string };
type AuthResult =
  | { action: 'allow' }
  | { action: 'redirect-login' };

export function evaluateAuth(input: AuthInput, passphrase: string): AuthResult {
  if (input.pathname === '/login') return { action: 'allow' };
  if (input.cookie && safeEqual(input.cookie, passphrase)) return { action: 'allow' };
  return { action: 'redirect-login' };
}
