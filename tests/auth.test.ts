import { describe, it, expect } from 'vitest';
import { evaluateAuth } from '@/lib/auth';

const PASS = 'secret';

describe('evaluateAuth', () => {
  it('allows when the cookie matches the passphrase', () => {
    expect(evaluateAuth({ cookie: PASS, keyParam: null, pathname: '/' }, PASS))
      .toEqual({ action: 'allow' });
  });
  it('sets the cookie and redirects when the key query param matches', () => {
    expect(evaluateAuth({ cookie: null, keyParam: PASS, pathname: '/' }, PASS))
      .toEqual({ action: 'set-cookie', redirectTo: '/' });
  });
  it('redirects to /login when unauthorized', () => {
    expect(evaluateAuth({ cookie: null, keyParam: null, pathname: '/' }, PASS))
      .toEqual({ action: 'redirect-login' });
  });
  it('always allows the /login path', () => {
    expect(evaluateAuth({ cookie: null, keyParam: null, pathname: '/login' }, PASS))
      .toEqual({ action: 'allow' });
  });
});
