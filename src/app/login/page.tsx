const inputClass =
  "rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-600";
const labelClass = "text-sm font-medium text-stone-700 dark:text-stone-300";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-stone-50 dark:bg-stone-950 px-6">
      <form action="/api/login" method="post" className="flex w-full max-w-xs flex-col gap-4">
        <h1 className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-50">
          Story Weaver
        </h1>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="user" className={labelClass}>
            Usuario
          </label>
          <input
            id="user"
            name="user"
            required
            autoFocus
            autoCapitalize="none"
            autoComplete="username"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className={labelClass}>
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className={inputClass}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Usuario o contraseña incorrectos.
          </p>
        )}
        <button
          type="submit"
          className="mt-2 rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
        >
          Entrar
        </button>
      </form>
    </main>
  );
}
