import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Create Account | DevConnect",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-6 py-12">
      <Card className="w-full">
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Join DevConnect as a client or developer.
        </p>
        <RegisterForm />
      </Card>
    </main>
  );
}
