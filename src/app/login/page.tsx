import { login } from '@/app/actions/login';

// Next.js 16: searchParams is async.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-100">
      <form action={login} className="w-full max-w-xs space-y-4 p-6">
        <h1 className="text-xl font-semibold">Pillars</h1>
        <p className="text-sm text-neutral-400">Enter your passphrase.</p>
        <input
          type="password"
          name="key"
          autoFocus
          className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2"
          placeholder="Passphrase"
        />
        {error ? <p className="text-sm text-red-400">Incorrect passphrase.</p> : null}
        <button className="w-full rounded-lg bg-emerald-600 px-3 py-2 font-medium">
          Enter
        </button>
      </form>
    </main>
  );
}
