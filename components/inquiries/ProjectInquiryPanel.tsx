"use client";

import { useCallback, useEffect, useState } from "react";
import {
  inquiryArchiveResponseSchema,
  inquiryErrorResponseSchema,
  inquiryListResponseSchema,
  inquiryMutationResponseSchema,
} from "@/lib/projectInquiryApiSchema";
import { ProjectInquiryEditForm } from "@/components/inquiries/ProjectInquiryEditForm";
import type { InquiryRole, ProjectInquiryView } from "@/types/projectInquiry";
import type {
  ProjectInquiryAcceptResponse,
  ProjectInquiryArchiveResponse,
  ProjectInquiryListResponse,
} from "@/types/projectInquiry";

type ProjectInquiryPanelProps = {
  role: InquiryRole;
};

const inquiryStatusLabels: Record<ProjectInquiryView["status"], string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
};

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

type InquiryLoadResult =
  { inquiries: ProjectInquiryView[] } | { error: string };

async function requestInquiryList(
  signal?: AbortSignal,
): Promise<InquiryLoadResult> {
  const response = await fetch("/api/inquiries", {
    cache: "no-store",
    signal,
  });
  const body: unknown = await response.json();

  if (!response.ok) {
    const parsedError = inquiryErrorResponseSchema.safeParse(body);
    return {
      error: parsedError.success
        ? parsedError.data.error
        : "We couldn't load inquiries. Please try again.",
    };
  }

  const result = inquiryListResponseSchema.safeParse(body);
  if (!result.success) {
    return { error: "We couldn't load inquiries. Please try again." };
  }

  return { inquiries: result.data.inquiries };
}

export function ProjectInquiryPanel({ role }: ProjectInquiryPanelProps) {
  const [inquiries, setInquiries] = useState<ProjectInquiryView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mutatingId, setMutatingId] = useState<string | null>(null);

  const loadInquiries = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await requestInquiryList(signal);
      if ("error" in result) {
        setError(result.error);
        return;
      }

      const responseData: ProjectInquiryListResponse = result;
      setInquiries(responseData.inquiries);
      setError("");
    } catch {
      if (!signal?.aborted) {
        setError("We couldn't reach the server. Please try again.");
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    requestInquiryList(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }

        if ("error" in result) {
          setError(result.error);
        } else {
          const responseData: ProjectInquiryListResponse = result;
          setInquiries(responseData.inquiries);
          setError("");
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("We couldn't reach the server. Please try again.");
          setIsLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  async function respondToInquiry(
    inquiryId: string,
    decision: "accept" | "decline",
  ) {
    setMutatingId(inquiryId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/inquiries/${encodeURIComponent(inquiryId)}/${decision}`,
        { method: "POST" },
      );
      const body: unknown = await response.json();

      if (!response.ok) {
        const parsedError = inquiryErrorResponseSchema.safeParse(body);
        setError(
          parsedError.success
            ? parsedError.data.error
            : `We couldn't ${decision} this inquiry. Please try again.`,
        );
        return;
      }

      const result = inquiryMutationResponseSchema.safeParse(body);
      if (!result.success) {
        setError(
          `We couldn't confirm the inquiry ${decision}. Refresh and try again.`,
        );
        return;
      }

      const responseData: ProjectInquiryAcceptResponse = result.data;
      setInquiries((current) =>
        current.map((inquiry) =>
          inquiry.id === inquiryId ? responseData.inquiry : inquiry,
        ),
      );
      setNotice(
        decision === "accept" ? "Inquiry accepted." : "Inquiry declined.",
      );
    } catch {
      setError(`We couldn't reach the server to ${decision} this inquiry.`);
    } finally {
      setMutatingId(null);
    }
  }

  async function archiveInquiry(inquiryId: string) {
    const confirmed = window.confirm(
      "Archive this pending inquiry? It will disappear from your active inquiry lists.",
    );
    if (!confirmed) {
      return;
    }

    setMutatingId(inquiryId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/inquiries/${encodeURIComponent(inquiryId)}/archive`,
        { method: "POST" },
      );
      const body: unknown = await response.json();

      if (!response.ok) {
        const parsedError = inquiryErrorResponseSchema.safeParse(body);
        setError(
          parsedError.success
            ? parsedError.data.error
            : "We couldn't archive this inquiry. Please try again.",
        );
        return;
      }

      const result = inquiryArchiveResponseSchema.safeParse(body);
      if (!result.success) {
        setError("We couldn't confirm the archive. Refresh and try again.");
        return;
      }

      const responseData: ProjectInquiryArchiveResponse = result.data;
      if (!responseData.archivedAt) {
        setError("We couldn't confirm the archive. Refresh and try again.");
        return;
      }

      setInquiries((current) =>
        current.filter((inquiry) => inquiry.id !== inquiryId),
      );
      setNotice("Inquiry archived and removed from active lists.");
    } catch {
      setError("We couldn't reach the server to archive this inquiry.");
    } finally {
      setMutatingId(null);
    }
  }

  return (
    <section
      aria-labelledby="inquiries-heading"
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1
            id="inquiries-heading"
            className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50"
          >
            {role === "CLIENT" ? "Sent inquiries" : "Received inquiries"}
          </h1>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">
            {role === "CLIENT"
              ? "Track the status of inquiries you sent to developers."
              : "Review project inquiries sent to your developer profile."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            setNotice("");
            void loadInquiries();
          }}
          disabled={isLoading || mutatingId !== null || editingId !== null}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="mt-6 text-sm text-red-700 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p
          className="mt-6 text-sm text-green-800 dark:text-green-200"
          role="status"
          aria-live="polite"
        >
          {notice}
        </p>
      )}

      {isLoading ? (
        <p
          className="py-10 text-center text-sm text-zinc-600 dark:text-zinc-400"
          role="status"
          aria-live="polite"
        >
          Loading inquiries...
        </p>
      ) : !error && inquiries.length === 0 ? (
        <p className="mt-8 text-sm text-zinc-600 dark:text-zinc-400">
          {role === "CLIENT"
            ? "You haven't sent any inquiries yet."
            : "You haven't received any inquiries yet."}
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {inquiries.map((inquiry) => (
            <li
              key={inquiry.id}
              className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800"
            >
              {role === "CLIENT" && editingId === inquiry.id ? (
                <ProjectInquiryEditForm
                  inquiry={inquiry}
                  onCancel={() => setEditingId(null)}
                  onSaved={(updatedInquiry) => {
                    setInquiries((current) =>
                      current.map((item) =>
                        item.id === inquiry.id ? updatedInquiry : item,
                      ),
                    );
                    setEditingId(null);
                    setError("");
                    setNotice("Inquiry updated.");
                  }}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        {role === "CLIENT" ? "Developer" : "From"}:{" "}
                        {inquiry.counterpartName}
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                        {inquiry.title}
                      </h2>
                    </div>
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {inquiryStatusLabels[inquiry.status]}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                    {inquiry.description}
                  </p>

                  {inquiry.requiredSkills.length > 0 && (
                    <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                      Skills: {inquiry.requiredSkills.join(", ")}
                    </p>
                  )}
                  {inquiry.budget && (
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      Budget: {inquiry.budget}
                    </p>
                  )}
                  {inquiry.preferredTimeline && (
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      Preferred timeline: {inquiry.preferredTimeline}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                    Sent {formatCreatedAt(inquiry.createdAt)}
                  </p>

                  {inquiry.status === "PENDING" && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {role === "CLIENT" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setNotice("");
                              setError("");
                              setEditingId(inquiry.id);
                            }}
                            disabled={mutatingId !== null || editingId !== null}
                            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Edit inquiry
                          </button>
                          <button
                            type="button"
                            onClick={() => void archiveInquiry(inquiry.id)}
                            disabled={mutatingId !== null || editingId !== null}
                            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
                          >
                            {mutatingId === inquiry.id
                              ? "Archiving..."
                              : "Archive inquiry"}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              void respondToInquiry(inquiry.id, "accept")
                            }
                            disabled={mutatingId !== null}
                            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {mutatingId === inquiry.id
                              ? "Updating..."
                              : "Accept inquiry"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void respondToInquiry(inquiry.id, "decline")
                            }
                            disabled={mutatingId !== null}
                            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
                          >
                            {mutatingId === inquiry.id
                              ? "Updating..."
                              : "Decline inquiry"}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
