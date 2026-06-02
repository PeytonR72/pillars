import { describe, it, expect } from 'vitest';
import { evaluateAuth } from '@/lib/auth';

const PASS = 'secret';

describe('evaluateAuth', () => {
  it('allows when the cookie matches the passphrase', () => {
    expect(evaluateAuth({ cookie: PASS, pathname: '/' }, PASS))
      .toEqual({ action: 'allow' });
  });
  it('redirects to /login when the cookie is missing', () => {
    expect(evaluateAuth({ cookie: null, pathname: '/' }, PASS))
      .toEqual({ action: 'redirect-login' });
  });
  it('redirects to /login when the cookie is wrong', () => {
    expect(evaluateAuth({ cookie: 'wrong', pathname: '/' }, PASS))
      .toEqual({ action: 'redirect-login' });
  });
  it('always allows the /login path', () => {
    expect(evaluateAuth({ cookie: null, pathname: '/login' }, PASS))
      .toEqual({ action: 'allow' });
  });
});
