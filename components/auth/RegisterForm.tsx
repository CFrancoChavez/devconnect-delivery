"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import { initialAuthFormState } from "@/types/auth";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialAuthFormState,
  );

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <div>
        <label
          htmlFor="register-email"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "register-email-error" : undefined
          }
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />
        {state.fieldErrors?.email && (
          <p
            id="register-email-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-password"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password ? "register-password-error" : undefined
          }
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />
        {state.fieldErrors?.password && (
          <p
            id="register-password-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.password}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-confirm-password"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Confirm password
        </label>
        <input
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
          aria-describedby={
            state.fieldErrors?.confirmPassword
              ? "register-confirm-password-error"
              : undefined
          }
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />
        {state.fieldErrors?.confirmPassword && (
          <p
            id="register-confirm-password-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.confirmPassword}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-role"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Account type
        </label>
        <select
          id="register-role"
          name="role"
          required
          defaultValue=""
          aria-invalid={Boolean(state.fieldErrors?.role)}
          aria-describedby={
            state.fieldErrors?.role ? "register-role-error" : undefined
          }
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        >
          <option value="" disabled>
            Select an account type
          </option>
          <option value="CLIENT">Client</option>
          <option value="DEVELOPER">Developer</option>
        </select>
        {state.fieldErrors?.role && (
          <p
            id="register-role-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.role}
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
        disabled={isPending}
        className="w-full rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-blue-800 underline-offset-4 hover:underline dark:text-blue-400"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
