import { ButtonLink } from "@/components/ui/ButtonLink";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
          DevConnect
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Find independent developers for your next project.
        </h1>
        <ButtonLink
          href="/developers"
          className="mt-8"
        >
          Browse developers
        </ButtonLink>
      </div>
    </main>
  );
}
