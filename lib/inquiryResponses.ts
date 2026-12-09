import type { ProjectInquiryView } from "@/types/projectInquiry";

type InquiryRecord = {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  budget: { toString(): string } | null;
  preferredTimeline: string | null;
  status: ProjectInquiryView["status"];
  createdAt: Date;
  updatedAt: Date;
  developer: {
    developerProfile: { displayName: string } | null;
  };
};

export function toProjectInquiryView(
  inquiry: InquiryRecord,
  role: "CLIENT" | "DEVELOPER",
): ProjectInquiryView {
  return {
    id: inquiry.id,
    title: inquiry.title,
    description: inquiry.description,
    requiredSkills: inquiry.requiredSkills,
    budget: inquiry.budget?.toString() ?? null,
    preferredTimeline: inquiry.preferredTimeline,
    status: inquiry.status,
    createdAt: inquiry.createdAt.toISOString(),
    updatedAt: inquiry.updatedAt.toISOString(),
    counterpartName:
      role === "CLIENT"
        ? (inquiry.developer.developerProfile?.displayName ?? "Developer")
        : "Client",
  };
}
