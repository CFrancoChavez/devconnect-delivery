import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DeveloperProfileForm } from "@/components/developers/DeveloperProfileForm";
import { getDeveloperAccess } from "@/lib/developerProfileAccess";
import { prisma } from "@/lib/prisma";
import { emptyDeveloperProfileFormValues } from "@/types/developerProfileForm";

export const metadata: Metadata = {
  title: "Developer Profile | DevConnect",
  description: "Create or edit your public developer profile.",
};

async function DeveloperProfileEditor() {
  const access = await getDeveloperAccess();

  if (access.status === "unauthenticated") {
    redirect("/login");
  }

  if (access.status === "forbidden") {
    redirect("/dashboard");
  }

  const profile = await prisma.developerProfile.findUnique({
    where: { userId: access.userId },
    select: {
      displayName: true,
      professionalTitle: true,
      bio: true,
      skills: true,
      yearsOfExperience: true,
      availability: true,
      portfolioLinks: true,
    },
  });

  const initialValues = profile
    ? {
        displayName: profile.displayName,
        professionalTitle: profile.professionalTitle,
        bio: profile.bio,
        skills: profile.skills.join("\n"),
        yearsOfExperience: String(profile.yearsOfExperience),
        availability: profile.availability,
        portfolioLinks: profile.portfolioLinks.join("\n"),
      }
    : emptyDeveloperProfileFormValues;

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
      <header>
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          Developer profile
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Share your experience, skills, availability, and portfolio with
          potential clients.
        </p>
      </header>

      <DeveloperProfileForm
        initialValues={initialValues}
        hasProfile={profile !== null}
      />
    </section>
  );
}

export default function DeveloperProfilePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-6 py-12 sm:px-8 sm:py-16">
      <Link
        href="/dashboard"
        className="text-sm font-semibold text-blue-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-blue-400"
      >
        Back to dashboard
      </Link>
      <Suspense
        fallback={
          <p
            className="py-10 text-center text-sm text-zinc-600 dark:text-zinc-400"
            role="status"
            aria-live="polite"
          >
            Loading your developer profile...
          </p>
        }
      >
        <div className="mt-6">
          <DeveloperProfileEditor />
        </div>
      </Suspense>
    </main>
  );
}
