import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Sign In | DevConnect",
};

type LoginPageProps = {
  searchParams: Promise<{ registered?: string | string[] }>;
};

async function LoginPageContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const registered = params.registered === "1";

  return (
    <LoginForm
      key={registered ? "registration-success" : "default"}
      registered={registered}
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-6 py-12">
      <Card className="w-full">
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          Sign in to DevConnect
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Access your account dashboard.
        </p>
        <Suspense
          fallback={
            <p
              className="mt-6 text-sm text-zinc-600 dark:text-zinc-400"
              role="status"
            >
              Loading sign-in form...
            </p>
          }
        >
          <LoginPageContent searchParams={searchParams} />
        </Suspense>
      </Card>
    </main>
  );
}
