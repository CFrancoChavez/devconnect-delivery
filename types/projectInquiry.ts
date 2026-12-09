export type InquiryStatus = "PENDING" | "ACCEPTED" | "DECLINED";

export type InquiryRole = "CLIENT" | "DEVELOPER";

export type ProjectInquiryView = {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  budget: string | null;
  preferredTimeline: string | null;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
  counterpartName: string;
};

export type ProjectInquiryCreateInput = {
  developerProfileId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  budget?: string;
  preferredTimeline?: string;
};

export type ProjectInquiryUpdateInput = Omit<
  ProjectInquiryCreateInput,
  "developerProfileId"
>;

export type ProjectInquiryCreateResponse = {
  inquiry: ProjectInquiryView;
};

export type ProjectInquiryUpdateResponse = {
  inquiry: ProjectInquiryView;
};

export type ProjectInquiryArchiveResponse = {
  archivedAt: string;
};

export type ProjectInquiryErrorResponse = {
  error: string;
  fieldErrors?: Partial<
    Record<
      | "title"
      | "description"
      | "requiredSkills"
      | "budget"
      | "preferredTimeline",
      string
    >
  >;
};

export type ProjectInquiryListResponse = {
  inquiries: ProjectInquiryView[];
};

export type ProjectInquiryAcceptResponse = {
  inquiry: ProjectInquiryView;
};
