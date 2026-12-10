"use client";

export default function DevelopersError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl items-center px-6 py-16">
      <div
        className="w-full rounded-2xl border border-zinc-200 p-8 text-center dark:border-zinc-800"
        role="alert"
      >
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          Unable to load developer profiles
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Something went wrong while loading this page. Please try again.
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-6 rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
