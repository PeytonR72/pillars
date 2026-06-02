import { describe, it, expect } from 'vitest';
import { safeEqual } from '@/lib/secure-compare';

describe('safeEqual', () => {
  it('is true for identical strings', () => {
    expect(safeEqual('hunter2', 'hunter2')).toBe(true);
  });
  it('is false for different strings of equal length', () => {
    expect(safeEqual('abcdef', 'abcxef')).toBe(false);
  });
  it('is false for different-length strings without throwing', () => {
    expect(safeEqual('short', 'a-much-longer-secret')).toBe(false);
  });
  it('is false when one side is empty', () => {
    expect(safeEqual('', 'nonempty')).toBe(false);
  });
});
