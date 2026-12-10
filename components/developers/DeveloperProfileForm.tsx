"use client";

import { developerProfileAction } from "@/app/actions/developerProfile";
import {
  emptyDeveloperProfileFormValues,
  type DeveloperProfileFormAction,
  type DeveloperProfileFormState,
  type DeveloperProfileFormValues,
} from "@/types/developerProfileForm";
import { useActionState, useState } from "react";

type DeveloperProfileFormProps = {
  initialValues: DeveloperProfileFormValues;
  hasProfile: boolean;
};

const fieldClassName =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50";

function getInitialState(hasProfile: boolean): DeveloperProfileFormState {
  return {
    status: "idle",
    message: "",
    hasProfile,
    action: null,
  };
}

export function DeveloperProfileForm({
  initialValues = emptyDeveloperProfileFormValues,
  hasProfile: initialHasProfile,
}: DeveloperProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    developerProfileAction,
    getInitialState(initialHasProfile),
  );
  const [values, setValues] = useState(initialValues);
  const [editedAfterDeletion, setEditedAfterDeletion] = useState(false);
  const [pendingAction, setPendingAction] =
    useState<DeveloperProfileFormAction | null>(null);
  const displayValues =
    state.action === "delete" && !state.hasProfile && !editedAfterDeletion
      ? emptyDeveloperProfileFormValues
      : values;

  function updateField<Field extends keyof DeveloperProfileFormValues>(
    field: Field,
    value: DeveloperProfileFormValues[Field],
  ) {
    const isNewProfile =
      state.action === "delete" && !state.hasProfile && !editedAfterDeletion;
    setValues((currentValues) => ({
      ...(isNewProfile ? emptyDeveloperProfileFormValues : currentValues),
      [field]: value,
    }));
    if (isNewProfile) {
      setEditedAfterDeletion(true);
    }
  }

  return (
    <form
      action={formAction}
      className="mt-8 space-y-5"
      onSubmit={(event) => {
        const submitter = event.nativeEvent.submitter;
        setPendingAction(
          submitter instanceof HTMLButtonElement && submitter.value === "delete"
            ? "delete"
            : "save",
        );
      }}
    >
      {(
        [
          ["displayName", "Display name"],
          ["professionalTitle", "Professional title"],
        ] as const
      ).map(([field, label]) => {
        const error = state.fieldErrors?.[field];

        return (
          <div key={field}>
            <label
              htmlFor={`profile-${field}`}
              className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              {label}
            </label>
            <input
              id={`profile-${field}`}
              name={field}
              type="text"
              required
              value={displayValues[field]}
              onChange={(event) =>
                updateField(field, event.currentTarget.value)
              }
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `profile-${field}-error` : undefined}
              className={fieldClassName}
            />
            {error && (
              <p
                id={`profile-${field}-error`}
                className="mt-1 text-sm text-red-800 dark:text-red-300"
              >
                {error}
              </p>
            )}
          </div>
        );
      })}

      <div>
        <label
          htmlFor="profile-bio"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Bio
        </label>
        <textarea
          id="profile-bio"
          name="bio"
          rows={5}
          required
          value={displayValues.bio}
          onChange={(event) => updateField("bio", event.currentTarget.value)}
          aria-invalid={Boolean(state.fieldErrors?.bio)}
          aria-describedby={
            state.fieldErrors?.bio ? "profile-bio-error" : undefined
          }
          className={fieldClassName}
        />
        {state.fieldErrors?.bio && (
          <p
            id="profile-bio-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.bio}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="profile-skills"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Skills
        </label>
        <textarea
          id="profile-skills"
          name="skills"
          rows={4}
          required
          value={displayValues.skills}
          onChange={(event) => updateField("skills", event.currentTarget.value)}
          aria-invalid={Boolean(state.fieldErrors?.skills)}
          aria-describedby={
            state.fieldErrors?.skills
              ? "profile-skills-hint profile-skills-error"
              : "profile-skills-hint"
          }
          className={fieldClassName}
        />
        <p
          id="profile-skills-hint"
          className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
        >
          Enter one skill per line.
        </p>
        {state.fieldErrors?.skills && (
          <p
            id="profile-skills-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.skills}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="profile-yearsOfExperience"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Years of experience
        </label>
        <input
          id="profile-yearsOfExperience"
          name="yearsOfExperience"
          type="number"
          min={0}
          step={1}
          required
          value={displayValues.yearsOfExperience}
          onChange={(event) =>
            updateField("yearsOfExperience", event.currentTarget.value)
          }
          aria-invalid={Boolean(state.fieldErrors?.yearsOfExperience)}
          aria-describedby={
            state.fieldErrors?.yearsOfExperience
              ? "profile-yearsOfExperience-error"
              : undefined
          }
          className={fieldClassName}
        />
        {state.fieldErrors?.yearsOfExperience && (
          <p
            id="profile-yearsOfExperience-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.yearsOfExperience}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="profile-availability"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Availability
        </label>
        <select
          id="profile-availability"
          name="availability"
          required
          value={displayValues.availability}
          onChange={(event) =>
            updateField("availability", event.currentTarget.value)
          }
          aria-invalid={Boolean(state.fieldErrors?.availability)}
          aria-describedby={
            state.fieldErrors?.availability
              ? "profile-availability-error"
              : undefined
          }
          className={fieldClassName}
        >
          <option value="AVAILABLE">Available</option>
          <option value="BUSY">Busy</option>
          <option value="UNAVAILABLE">Unavailable</option>
        </select>
        {state.fieldErrors?.availability && (
          <p
            id="profile-availability-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.availability}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="profile-portfolioLinks"
          className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Portfolio links
        </label>
        <textarea
          id="profile-portfolioLinks"
          name="portfolioLinks"
          rows={4}
          value={displayValues.portfolioLinks}
          onChange={(event) =>
            updateField("portfolioLinks", event.currentTarget.value)
          }
          aria-invalid={Boolean(state.fieldErrors?.portfolioLinks)}
          aria-describedby={
            state.fieldErrors?.portfolioLinks
              ? "profile-portfolioLinks-hint profile-portfolioLinks-error"
              : "profile-portfolioLinks-hint"
          }
          className={fieldClassName}
        />
        <p
          id="profile-portfolioLinks-hint"
          className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
        >
          Enter one HTTP or HTTPS URL per line. This field is optional.
        </p>
        {state.fieldErrors?.portfolioLinks && (
          <p
            id="profile-portfolioLinks-error"
            className="mt-1 text-sm text-red-800 dark:text-red-300"
          >
            {state.fieldErrors.portfolioLinks}
          </p>
        )}
      </div>

      {state.message && state.status !== "idle" && (
        <p
          className={
            state.status === "success"
              ? "text-sm text-green-900 dark:text-green-200"
              : "text-sm text-red-800 dark:text-red-300"
          }
          role={state.status === "success" ? "status" : "alert"}
          aria-live="polite"
        >
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button
          type="submit"
          name="intent"
          value="save"
          disabled={isPending}
          className="w-full rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isPending && pendingAction === "save"
            ? "Saving profile..."
            : "Save profile"}
        </button>

        {state.hasProfile && (
          <button
            type="submit"
            name="intent"
            value="delete"
            formNoValidate
            onClick={(event) => {
              const confirmed = window.confirm(
                "Delete your public profile? Your account and existing inquiries will be kept, and you can create a new profile later.",
              );
              if (!confirmed) {
                event.preventDefault();
              } else {
                setEditedAfterDeletion(false);
              }
            }}
            disabled={isPending}
            className="w-full rounded-lg border border-red-300 px-5 py-3 text-sm font-semibold text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950 sm:w-auto"
          >
            {isPending && pendingAction === "delete"
              ? "Deleting profile..."
              : "Delete profile"}
          </button>
        )}
      </div>
    </form>
  );
}
