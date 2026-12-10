"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { loginAction } from "@/app/actions/auth";
import { initialAuthFormState } from "@/types/auth";

type LoginFormProps = {
  registered: boolean;
};

export function LoginForm({ registered }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialAuthFormState,
  );
  useEffect(() => {
    if (state.status === "success") {
      window.location.replace("/dashboard");
    }
  }, [state.status]);
  return (
    <form action={formAction} className="mt-6 space-y-5">
      {registered && (
        <p
          className="rounded-lg bg-green-50 p-3 text-sm text-green-900 dark:bg-green-950 dark:text-green-200"
          role="status"
        >
          Your account is ready. Sign in to continue.
        </p>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "login-email-error" : undefined
          }
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />
        {state.fieldErrors?.email && (
          <p
            id="login-email-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password ? "login-password-error" : undefined
          }
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />
        {state.fieldErrors?.password && (
          <p
            id="login-password-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.password}
          </p>
        )}
      </div>

      {state.message && (
        <p className="text-sm text-red-800 dark:text-red-300" role="alert">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || state.status === "success"}
        className="w-full rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Need an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-blue-800 underline-offset-4 hover:underline dark:text-blue-400"
        >
          Register
        </Link>
      </p>
    </form>
  );
}
