import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { logoutAction } from "@/app/actions/auth";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";

export const metadata: Metadata = {
  title: "Dashboard | DevConnect",
};

async function AuthenticatedDashboard() {
  await connection();

  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <Card>
      <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
        Welcome to your dashboard
      </h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Signed in as {session.user.email}
      </p>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Account role: {session.user.role}
      </p>
      {session.user.role === "DEVELOPER" && (
        <p className="mt-4">
          <Link
            href="/dashboard/profile"
            className="text-sm font-semibold text-blue-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-blue-400"
          >
            Create or edit your developer profile
          </Link>
        </p>
      )}
      <p className="mt-4">
        <Link
          href="/dashboard/inquiries"
          className="text-sm font-semibold text-blue-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-blue-400"
        >
          View your project inquiries
        </Link>
      </p>
      <form action={logoutAction} className="mt-6">
        <LogoutButton />
      </form>
    </Card>
  );
}

export default function DashboardPage() {
  return (
    <PageContainer>
      <Suspense
        fallback={
          <p
            className="py-10 text-center text-sm text-zinc-600 dark:text-zinc-400"
            role="status"
            aria-live="polite"
          >
            Loading your dashboard...
          </p>
        }
      >
        <AuthenticatedDashboard />
      </Suspense>
    </PageContainer>
  );
}
