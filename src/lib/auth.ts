export const AUTH_COOKIE = 'pillars_auth';

type AuthInput = { cookie: string | null; keyParam: string | null; pathname: string };
type AuthResult =
  | { action: 'allow' }
  | { action: 'set-cookie'; redirectTo: string }
  | { action: 'redirect-login' };

export function evaluateAuth(input: AuthInput, passphrase: string): AuthResult {
  if (input.pathname === '/login') return { action: 'allow' };
  if (input.cookie && input.cookie === passphrase) return { action: 'allow' };
  if (input.keyParam && input.keyParam === passphrase) {
    return { action: 'set-cookie', redirectTo: input.pathname };
  }
  return { action: 'redirect-login' };
}
