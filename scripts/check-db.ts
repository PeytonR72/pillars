/**
 * Read-only Supabase connectivity probe for debugging local setup.
 * Run: npx tsx scripts/check-db.ts
 * Prints connection facts (secrets masked) and the REAL error from one select.
 */
import { config } from 'dotenv';
config({ path: '.env.local' }); // Next reads this; dotenv does not by default
config(); // .env fallback (does not override already-set vars)

import { createClient } from '@supabase/supabase-js';

function mask(v?: string): string {
  if (!v) return '(unset)';
  return `${v.slice(0, 8)}… (len ${v.length})`;
}

/** If the key is a JWT, decode the role/ref claims (NOT the signature). */
function jwtClaims(key?: string): { role?: string; ref?: string } | null {
  if (!key) return null;
  const parts = key.split('.');
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return { role: payload.role, ref: payload.ref };
  } catch {
    return null;
  }
}

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('--- env ---');
  console.log('SUPABASE_URL            :', url ?? '(unset)');
  console.log('SUPABASE_SERVICE_ROLE   :', mask(key));
  const claims = jwtClaims(key);
  if (claims) {
    console.log('  key JWT role          :', claims.role, '   key ref:', claims.ref);
  } else if (key) {
    console.log('  key format            : non-JWT (e.g. sb_secret_… / sb_publishable_…)');
  }
  if (!url || !key) {
    console.log('\nMissing required env var(s). Fill .env.local and re-run.');
    process.exit(2);
  }

  let urlRef = '';
  try {
    const host = new URL(url).host;
    urlRef = host.split('.')[0];
    console.log('  URL host              :', host, '   url ref:', urlRef);
  } catch {
    console.log('  URL host              : !! SUPABASE_URL is not a valid URL !!');
  }
  if (claims?.ref && urlRef && claims.ref !== urlRef) {
    console.log('  ⚠ key ref != url ref  : key and URL are from DIFFERENT projects');
  }

  console.log('\n--- query: select id from pillars limit 1 ---');
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  try {
    const { data, error, status } = await supabase.from('pillars').select('id').limit(1);
    console.log('HTTP status :', status);
    if (error) {
      console.log('QUERY ERROR :', JSON.stringify(error, null, 2));
    } else {
      console.log('OK — pillars rows visible:', data?.length ?? 0);
    }
  } catch (e) {
    console.log('THROWN (transport-level):', e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    const cause = (e as { cause?: unknown })?.cause;
    if (cause) console.log('cause       :', String(cause));
  }
}

main().then(() => process.exit(0));
