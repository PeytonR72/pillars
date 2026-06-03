import { login } from '@/app/actions/login';

// Next.js 16: searchParams is async.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <form action={login} className="glass rise w-full max-w-sm p-8">
        <div className="flex items-center gap-2.5">
          <span
            className="h-7 w-7 rounded-full"
            style={{
              background: 'radial-gradient(circle at 32% 28%, #ffd2a6, #ff8a3d 45%, #ff2d75 90%)',
              boxShadow: '0 0 18px -2px rgba(255,90,120,0.55)',
            }}
          />
          <span className="font-display text-lg font-semibold tracking-tight">Pillars</span>
        </div>

        <h1 className="mt-7 font-display text-2xl font-semibold tracking-tight">Welcome back.</h1>
        <p className="mt-1.5 text-sm text-[color:var(--text-muted)]">
          Enter your passphrase to continue.
        </p>

        <input
          type="password"
          name="key"
          autoFocus
          placeholder="Passphrase"
          className="field mt-6 w-full px-4 py-3 text-[15px]"
        />
        {error ? <p className="mt-3 text-sm text-[#ff8ea3]">Incorrect passphrase.</p> : null}

        <button className="btn-primary mt-5 w-full px-4 py-3 text-sm">Enter →</button>
      </form>
    </main>
  );
}
