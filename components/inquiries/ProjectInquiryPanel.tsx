"use client";

import { useCallback, useEffect, useState } from "react";
import {
  inquiryErrorResponseSchema,
  inquiryListResponseSchema,
  inquiryMutationResponseSchema,
} from "@/lib/projectInquiryApiSchema";
import type { InquiryRole, ProjectInquiryView } from "@/types/projectInquiry";
import type {
  ProjectInquiryAcceptResponse,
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
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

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

  async function acceptInquiry(inquiryId: string) {
    setAcceptingId(inquiryId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/inquiries/${encodeURIComponent(inquiryId)}/accept`,
        { method: "POST" },
      );
      const body: unknown = await response.json();

      if (!response.ok) {
        const parsedError = inquiryErrorResponseSchema.safeParse(body);
        setError(
          parsedError.success
            ? parsedError.data.error
            : "We couldn't accept this inquiry. Please try again.",
        );
        return;
      }

      const result = inquiryMutationResponseSchema.safeParse(body);
      if (!result.success) {
        setError(
          "We couldn't confirm the inquiry status. Refresh and try again.",
        );
        return;
      }

      const responseData: ProjectInquiryAcceptResponse = result.data;
      setInquiries((current) =>
        current.map((inquiry) =>
          inquiry.id === inquiryId ? responseData.inquiry : inquiry,
        ),
      );
      setNotice("Inquiry accepted.");
    } catch {
      setError("We couldn't reach the server. Please try again.");
    } finally {
      setAcceptingId(null);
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
          disabled={isLoading || acceptingId !== null}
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

              {role === "DEVELOPER" && inquiry.status === "PENDING" && (
                <button
                  type="button"
                  onClick={() => void acceptInquiry(inquiry.id)}
                  disabled={acceptingId !== null}
                  className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {acceptingId === inquiry.id
                    ? "Accepting..."
                    : "Accept inquiry"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
