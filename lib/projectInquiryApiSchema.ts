import { z } from "zod";

const projectInquiryViewSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  requiredSkills: z.array(z.string()),
  budget: z.string().nullable(),
  preferredTimeline: z.string().nullable(),
  status: z.enum(["PENDING", "ACCEPTED", "DECLINED"]),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  counterpartName: z.string(),
});

export const inquiryListResponseSchema = z.object({
  inquiries: z.array(projectInquiryViewSchema),
});

export const inquiryMutationResponseSchema = z.object({
  inquiry: projectInquiryViewSchema,
});

export const inquiryArchiveResponseSchema = z.object({
  archivedAt: z.iso.datetime(),
});

export const inquiryErrorResponseSchema = z.object({
  error: z.string(),
  fieldErrors: z.record(z.string(), z.string()).optional(),
});
