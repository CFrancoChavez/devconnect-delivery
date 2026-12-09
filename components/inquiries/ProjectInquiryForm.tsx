"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  inquiryErrorResponseSchema,
  inquiryMutationResponseSchema,
} from "@/lib/projectInquiryApiSchema";
import type { ProjectInquiryCreateInput } from "@/types/projectInquiry";

type ProjectInquiryFormProps = {
  developerProfileId: string;
  developerName: string;
};

type FieldErrors = Partial<
  Record<
    "title" | "description" | "requiredSkills" | "budget" | "preferredTimeline",
    string
  >
>;

const fieldClassName =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50";

const emptyValues = {
  title: "",
  description: "",
  requiredSkills: "",
  budget: "",
  preferredTimeline: "",
};

function getFieldError(
  fieldErrors: Record<string, string>,
  field: keyof FieldErrors,
) {
  return fieldErrors[field];
}

export function ProjectInquiryForm({
  developerProfileId,
  developerName,
}: ProjectInquiryFormProps) {
  const [values, setValues] = useState(emptyValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPending, setIsPending] = useState(false);

  function updateField(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    if (isSuccess) {
      setMessage("");
      setIsSuccess(false);
    }
  }

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setMessage("");
    setIsSuccess(false);
    setFieldErrors({});

    const payload: ProjectInquiryCreateInput = {
      developerProfileId,
      title: values.title,
      description: values.description,
      requiredSkills: values.requiredSkills
        .split(/\r?\n/)
        .map((skill) => skill.trim())
        .filter(Boolean),
      ...(values.budget.trim() ? { budget: values.budget.trim() } : {}),
      ...(values.preferredTimeline.trim()
        ? { preferredTimeline: values.preferredTimeline.trim() }
        : {}),
    };

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body: unknown = await response.json();

      if (!response.ok) {
        const parsedError = inquiryErrorResponseSchema.safeParse(body);

        if (!parsedError.success) {
          setMessage("We couldn't send your inquiry. Please try again.");
          return;
        }

        const errors: FieldErrors = {};
        for (const field of [
          "title",
          "description",
          "requiredSkills",
          "budget",
          "preferredTimeline",
        ] as const) {
          const error = getFieldError(
            parsedError.data.fieldErrors ?? {},
            field,
          );
          if (error) {
            errors[field] = error;
          }
        }

        setFieldErrors(errors);
        setMessage(parsedError.data.error);
        return;
      }

      const result = inquiryMutationResponseSchema.safeParse(body);
      if (!result.success) {
        setMessage("We couldn't confirm your inquiry. Check your inquiries.");
        return;
      }

      setValues(emptyValues);
      setFieldErrors({});
      setMessage("Your inquiry was sent successfully.");
      setIsSuccess(true);
    } catch {
      setMessage("We couldn't reach the server. Your entries are still here.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
      <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
        Contact {developerName}
      </h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Describe the work you have in mind. Your inquiry will be sent as
        pending.
      </p>

      <form onSubmit={submitInquiry} className="mt-8 space-y-5">
        <div>
          <label
            htmlFor="inquiry-title"
            className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Project title
          </label>
          <input
            id="inquiry-title"
            name="title"
            type="text"
            maxLength={160}
            required
            value={values.title}
            onChange={(event) =>
              updateField("title", event.currentTarget.value)
            }
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={
              fieldErrors.title ? "inquiry-title-error" : undefined
            }
            className={fieldClassName}
          />
          {fieldErrors.title && (
            <p
              id="inquiry-title-error"
              className="mt-1 text-sm text-red-700 dark:text-red-400"
            >
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-description"
            className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Project description
          </label>
          <textarea
            id="inquiry-description"
            name="description"
            rows={6}
            maxLength={10000}
            required
            value={values.description}
            onChange={(event) =>
              updateField("description", event.currentTarget.value)
            }
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "inquiry-description-error" : undefined
            }
            className={fieldClassName}
          />
          {fieldErrors.description && (
            <p
              id="inquiry-description-error"
              className="mt-1 text-sm text-red-700 dark:text-red-400"
            >
              {fieldErrors.description}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-required-skills"
            className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Required skills
          </label>
          <textarea
            id="inquiry-required-skills"
            name="requiredSkills"
            rows={3}
            value={values.requiredSkills}
            onChange={(event) =>
              updateField("requiredSkills", event.currentTarget.value)
            }
            aria-invalid={Boolean(fieldErrors.requiredSkills)}
            aria-describedby={
              fieldErrors.requiredSkills
                ? "inquiry-skills-hint inquiry-skills-error"
                : "inquiry-skills-hint"
            }
            className={fieldClassName}
          />
          <p
            id="inquiry-skills-hint"
            className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
          >
            Add one skill per line. This field is optional.
          </p>
          {fieldErrors.requiredSkills && (
            <p
              id="inquiry-skills-error"
              className="mt-1 text-sm text-red-700 dark:text-red-400"
            >
              {fieldErrors.requiredSkills}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inquiry-budget"
              className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Budget (optional)
            </label>
            <input
              id="inquiry-budget"
              name="budget"
              type="number"
              min={0}
              step="0.01"
              value={values.budget}
              onChange={(event) =>
                updateField("budget", event.currentTarget.value)
              }
              aria-invalid={Boolean(fieldErrors.budget)}
              aria-describedby={
                fieldErrors.budget ? "inquiry-budget-error" : undefined
              }
              className={fieldClassName}
            />
            {fieldErrors.budget && (
              <p
                id="inquiry-budget-error"
                className="mt-1 text-sm text-red-700 dark:text-red-400"
              >
                {fieldErrors.budget}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="inquiry-timeline"
              className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Preferred timeline (optional)
            </label>
            <input
              id="inquiry-timeline"
              name="preferredTimeline"
              type="text"
              maxLength={120}
              value={values.preferredTimeline}
              onChange={(event) =>
                updateField("preferredTimeline", event.currentTarget.value)
              }
              aria-invalid={Boolean(fieldErrors.preferredTimeline)}
              aria-describedby={
                fieldErrors.preferredTimeline
                  ? "inquiry-timeline-error"
                  : undefined
              }
              className={fieldClassName}
            />
            {fieldErrors.preferredTimeline && (
              <p
                id="inquiry-timeline-error"
                className="mt-1 text-sm text-red-700 dark:text-red-400"
              >
                {fieldErrors.preferredTimeline}
              </p>
            )}
          </div>
        </div>

        {message && (
          <p
            className={
              isSuccess
                ? "text-sm text-green-800 dark:text-green-200"
                : "text-sm text-red-700 dark:text-red-400"
            }
            role={isSuccess ? "status" : "alert"}
            aria-live="polite"
          >
            {message}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          {isSuccess && (
            <Link
              href="/dashboard/inquiries"
              className="inline-flex rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              View your inquiries
            </Link>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isPending ? "Sending inquiry..." : "Send inquiry"}
          </button>
        </div>
      </form>
    </section>
  );
}
