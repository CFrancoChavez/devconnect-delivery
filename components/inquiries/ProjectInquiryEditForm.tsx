"use client";

import { useState, type FormEvent } from "react";
import {
  inquiryErrorResponseSchema,
  inquiryMutationResponseSchema,
} from "@/lib/projectInquiryApiSchema";
import type {
  ProjectInquiryUpdateInput,
  ProjectInquiryUpdateResponse,
  ProjectInquiryView,
} from "@/types/projectInquiry";

type ProjectInquiryEditFormProps = {
  inquiry: ProjectInquiryView;
  onCancel: () => void;
  onSaved: (inquiry: ProjectInquiryView) => void;
};

type EditableField =
  "title" | "description" | "requiredSkills" | "budget" | "preferredTimeline";

type FieldErrors = Partial<Record<EditableField, string>>;

const fieldClassName =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50";

function firstFieldError(
  fieldErrors: Record<string, string>,
  field: EditableField,
) {
  return fieldErrors[field];
}

export function ProjectInquiryEditForm({
  inquiry,
  onCancel,
  onSaved,
}: ProjectInquiryEditFormProps) {
  const [values, setValues] = useState({
    title: inquiry.title,
    description: inquiry.description,
    requiredSkills: inquiry.requiredSkills.join("\n"),
    budget: inquiry.budget ?? "",
    preferredTimeline: inquiry.preferredTimeline ?? "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  function updateField(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function saveInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setError("");
    setFieldErrors({});

    const payload: ProjectInquiryUpdateInput = {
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
      const response = await fetch(
        `/api/inquiries/${encodeURIComponent(inquiry.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body: unknown = await response.json();

      if (!response.ok) {
        const parsedError = inquiryErrorResponseSchema.safeParse(body);
        if (!parsedError.success) {
          setError("We couldn't update this inquiry. Please try again.");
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
          const fieldError = firstFieldError(
            parsedError.data.fieldErrors ?? {},
            field,
          );
          if (fieldError) {
            errors[field] = fieldError;
          }
        }

        setFieldErrors(errors);
        setError(parsedError.data.error);
        return;
      }

      const result = inquiryMutationResponseSchema.safeParse(body);
      if (!result.success) {
        setError("We couldn't confirm the updated inquiry. Please refresh.");
        return;
      }

      const responseData: ProjectInquiryUpdateResponse = result.data;
      onSaved(responseData.inquiry);
    } catch {
      setError("We couldn't reach the server. Your entries are still here.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      onSubmit={saveInquiry}
      className="mt-4 space-y-4 border-t border-zinc-200 pt-4 dark:border-zinc-800"
    >
      <div>
        <label
          htmlFor={`inquiry-${inquiry.id}-title`}
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Project title
        </label>
        <input
          id={`inquiry-${inquiry.id}-title`}
          type="text"
          maxLength={160}
          required
          value={values.title}
          onChange={(event) => updateField("title", event.currentTarget.value)}
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={
            fieldErrors.title ? `inquiry-${inquiry.id}-title-error` : undefined
          }
          className={fieldClassName}
        />
        {fieldErrors.title && (
          <p
            id={`inquiry-${inquiry.id}-title-error`}
            className="mt-1 text-sm text-red-700 dark:text-red-400"
          >
            {fieldErrors.title}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor={`inquiry-${inquiry.id}-description`}
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Project description
        </label>
        <textarea
          id={`inquiry-${inquiry.id}-description`}
          rows={5}
          maxLength={10000}
          required
          value={values.description}
          onChange={(event) =>
            updateField("description", event.currentTarget.value)
          }
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={
            fieldErrors.description
              ? `inquiry-${inquiry.id}-description-error`
              : undefined
          }
          className={fieldClassName}
        />
        {fieldErrors.description && (
          <p
            id={`inquiry-${inquiry.id}-description-error`}
            className="mt-1 text-sm text-red-700 dark:text-red-400"
          >
            {fieldErrors.description}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor={`inquiry-${inquiry.id}-skills`}
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Required skills
        </label>
        <textarea
          id={`inquiry-${inquiry.id}-skills`}
          rows={3}
          value={values.requiredSkills}
          onChange={(event) =>
            updateField("requiredSkills", event.currentTarget.value)
          }
          aria-invalid={Boolean(fieldErrors.requiredSkills)}
          aria-describedby={
            fieldErrors.requiredSkills
              ? `inquiry-${inquiry.id}-skills-hint inquiry-${inquiry.id}-skills-error`
              : `inquiry-${inquiry.id}-skills-hint`
          }
          className={fieldClassName}
        />
        <p
          id={`inquiry-${inquiry.id}-skills-hint`}
          className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
        >
          Enter one skill per line. This field is optional.
        </p>
        {fieldErrors.requiredSkills && (
          <p
            id={`inquiry-${inquiry.id}-skills-error`}
            className="mt-1 text-sm text-red-700 dark:text-red-400"
          >
            {fieldErrors.requiredSkills}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`inquiry-${inquiry.id}-budget`}
            className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Budget (optional)
          </label>
          <input
            id={`inquiry-${inquiry.id}-budget`}
            type="number"
            min={0}
            step="0.01"
            value={values.budget}
            onChange={(event) =>
              updateField("budget", event.currentTarget.value)
            }
            aria-invalid={Boolean(fieldErrors.budget)}
            aria-describedby={
              fieldErrors.budget
                ? `inquiry-${inquiry.id}-budget-error`
                : undefined
            }
            className={fieldClassName}
          />
          {fieldErrors.budget && (
            <p
              id={`inquiry-${inquiry.id}-budget-error`}
              className="mt-1 text-sm text-red-700 dark:text-red-400"
            >
              {fieldErrors.budget}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`inquiry-${inquiry.id}-timeline`}
            className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Preferred timeline (optional)
          </label>
          <input
            id={`inquiry-${inquiry.id}-timeline`}
            type="text"
            maxLength={120}
            value={values.preferredTimeline}
            onChange={(event) =>
              updateField("preferredTimeline", event.currentTarget.value)
            }
            aria-invalid={Boolean(fieldErrors.preferredTimeline)}
            aria-describedby={
              fieldErrors.preferredTimeline
                ? `inquiry-${inquiry.id}-timeline-error`
                : undefined
            }
            className={fieldClassName}
          />
          {fieldErrors.preferredTimeline && (
            <p
              id={`inquiry-${inquiry.id}-timeline-error`}
              className="mt-1 text-sm text-red-700 dark:text-red-400"
            >
              {fieldErrors.preferredTimeline}
            </p>
          )}
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-700 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      {isPending && (
        <p
          className="text-sm text-zinc-600 dark:text-zinc-400"
          role="status"
          aria-live="polite"
        >
          Saving changes...
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save changes"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
