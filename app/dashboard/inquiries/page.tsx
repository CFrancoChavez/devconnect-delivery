import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProjectInquiryPanel } from "@/components/inquiries/ProjectInquiryPanel";
import { getInquiryAccess } from "@/lib/inquiryAccess";

export const metadata: Metadata = {
  title: "Project Inquiries | DevConnect",
  description: "View and manage your project inquiries.",
};

async function InquiryDashboardContent() {
  await connection();

  const access = await getInquiryAccess();
  if (access.status === "unauthenticated") {
    redirect("/login");
  }
  if (access.status === "forbidden") {
    redirect("/dashboard");
  }

  return <ProjectInquiryPanel role={access.role} />;
}

export default function InquiryDashboardPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-12 sm:px-8 sm:py-16">
      <Suspense
        fallback={
          <p
            className="py-10 text-center text-sm text-zinc-600 dark:text-zinc-400"
            role="status"
            aria-live="polite"
          >
            Loading your inquiries...
          </p>
        }
      >
        <InquiryDashboardContent />
      </Suspense>
    </main>
  );
}
