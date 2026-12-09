import { z } from "zod";

const uuidSchema = z.string().uuid();

function normalizedList(value: string[]) {
  const seen = new Set<string>();

  return value
    .map((item) => item.trim())
    .filter((item) => {
      if (!item) {
        return false;
      }

      const key = item.toLowerCase();

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
}

const inquiryContentSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(160),
  description: z.string().trim().min(1, "Enter a description.").max(10000),
  requiredSkills: z
    .array(z.string().max(100))
    .transform(normalizedList)
    .pipe(z.array(z.string().min(1).max(100)).max(30)),
  budget: z
    .string()
    .trim()
    .max(13)
    .regex(/^\d{1,10}(?:\.\d{1,2})?$/, "Enter a valid nonnegative budget.")
    .optional()
    .or(z.literal("")),
  preferredTimeline: z
    .string()
    .trim()
    .max(120, "Use 120 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

function normalizeInquiryContent<
  T extends { budget?: string; preferredTimeline?: string },
>({ budget, preferredTimeline, ...inquiry }: T) {
  return {
    ...inquiry,
    budget: budget || undefined,
    preferredTimeline: preferredTimeline || undefined,
  };
}

export const inquiryCreateSchema = inquiryContentSchema
  .extend({ developerProfileId: uuidSchema })
  .strict()
  .transform(normalizeInquiryContent);

export const inquiryUpdateSchema = inquiryContentSchema
  .strict()
  .transform(normalizeInquiryContent);

export const inquiryIdSchema = uuidSchema;
