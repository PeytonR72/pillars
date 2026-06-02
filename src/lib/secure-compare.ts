import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Constant-time string equality. Hashes both inputs to fixed-length digests first,
 * so it is safe for unequal-length inputs and does not leak length via timing.
 */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}
