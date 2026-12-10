import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProjectInquiryForm } from "@/components/inquiries/ProjectInquiryForm";
import { getInquiryAccess } from "@/lib/inquiryAccess";
import { inquiryIdSchema } from "@/lib/inquiryValidation";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Send a Project Inquiry | DevConnect",
  description: "Send a project inquiry to a developer on DevConnect.",
};

type NewInquiryPageProps = {
  params: Promise<{ id: string }>;
};

async function NewInquiryContent({ params }: NewInquiryPageProps) {
  await connection();

  const access = await getInquiryAccess();
  if (access.status === "unauthenticated") {
    redirect("/login");
  }
  if (access.status === "forbidden" || access.role !== "CLIENT") {
    redirect("/dashboard");
  }

  const { id } = await params;
  const parsedId = inquiryIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const profile = await prisma.developerProfile.findUnique({
    where: { id: parsedId.data },
    select: {
      displayName: true,
      user: { select: { role: true } },
    },
  });

  if (!profile || profile.user.role !== "DEVELOPER") {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-6 py-12 sm:px-8 sm:py-16">
      <Link
        href={`/developers/${id}`}
        className="text-sm font-semibold text-blue-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-blue-400"
      >
        Back to developer profile
      </Link>
      <div className="mt-6">
        <ProjectInquiryForm
          developerProfileId={id}
          developerName={profile.displayName}
        />
      </div>
    </main>
  );
}

export default function NewInquiryPage({ params }: NewInquiryPageProps) {
  return (
    <Suspense
      fallback={
        <main
          className="mx-auto flex min-h-screen max-w-4xl items-center px-6 py-12 sm:px-8"
          role="status"
          aria-live="polite"
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Loading inquiry form...
          </p>
        </main>
      }
    >
      <NewInquiryContent params={params} />
    </Suspense>
  );
}
