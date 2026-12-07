"use server";

import { Availability } from "@/generated/prisma/client";
import { getDeveloperAccess } from "@/lib/developerProfileAccess";
import { prisma } from "@/lib/prisma";
import type { DeveloperProfileFormState } from "@/types/developerProfileForm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

function splitList(value: string, caseSensitive = true): string[] {
  const seen = new Set<string>();

  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter((item) => {
      if (!item) {
        return false;
      }

      const key = caseSensitive ? item : item.toLowerCase();

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
}

const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Enter your display name."),
  professionalTitle: z.string().trim().min(1, "Enter your professional title."),
  bio: z.string().trim().min(1, "Enter a short bio."),
  skills: z
    .string()
    .transform((value) => splitList(value, false))
    .pipe(z.array(z.string()).min(1, "Enter at least one skill.")),
  yearsOfExperience: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a nonnegative whole number.")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(0, "Enter a nonnegative whole number.")
        .max(2147483647, "Enter a valid number of years."),
    ),
  availability: z.enum(Availability),
  portfolioLinks: z
    .string()
    .transform((value) => splitList(value))
    .pipe(
      z.array(
        z.url({
          protocol: /^https?$/i,
          message: "Enter a valid HTTP or HTTPS URL.",
        }),
      ),
    ),
});

export async function saveDeveloperProfileAction(
  _previousState: DeveloperProfileFormState,
  formData: FormData,
): Promise<DeveloperProfileFormState> {
  const access = await getDeveloperAccess();

  if (access.status === "unauthenticated") {
    redirect("/login");
  }

  if (access.status === "forbidden") {
    redirect("/dashboard");
  }

  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
    professionalTitle: formData.get("professionalTitle"),
    bio: formData.get("bio"),
    skills: formData.get("skills"),
    yearsOfExperience: formData.get("yearsOfExperience"),
    availability: formData.get("availability"),
    portfolioLinks: formData.get("portfolioLinks"),
  });

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: {
        displayName: errors.displayName?.[0],
        professionalTitle: errors.professionalTitle?.[0],
        bio: errors.bio?.[0],
        skills: errors.skills?.[0],
        yearsOfExperience: errors.yearsOfExperience?.[0],
        availability: errors.availability?.[0],
        portfolioLinks: errors.portfolioLinks?.[0],
      },
    };
  }

  let profileId: string;

  try {
    const profile = await prisma.developerProfile.upsert({
      where: { userId: access.userId },
      create: {
        ...parsed.data,
        userId: access.userId,
      },
      update: parsed.data,
      select: { id: true },
    });
    profileId = profile.id;
  } catch (error) {
    console.error(
      "[developer-profile] Save failed:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return {
      status: "error",
      message: "We couldn't save your profile. Please try again later.",
    };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/developers");
  revalidatePath(`/developers/${profileId}`);

  return {
    status: "success",
    message: "Your profile has been saved.",
    fieldErrors: {},
  };
}
