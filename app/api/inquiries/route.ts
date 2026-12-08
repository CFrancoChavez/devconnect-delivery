import { getInquiryAccess } from "@/lib/inquiryAccess";
import { toProjectInquiryView } from "@/lib/inquiryResponses";
import { inquiryCreateSchema } from "@/lib/inquiryValidation";
import { isSameOriginMutation } from "@/lib/sameOrigin";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const noStoreHeaders = { "Cache-Control": "private, no-store" };

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status, headers: noStoreHeaders });
}

export async function GET() {
  let access: Awaited<ReturnType<typeof getInquiryAccess>>;

  try {
    access = await getInquiryAccess();
  } catch (error) {
    console.error(
      "[inquiries] Access check failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return errorResponse(
      "We couldn't load inquiries. Please try again later.",
      500,
    );
  }

  if (access.status === "unauthenticated") {
    return errorResponse("Sign in to view inquiries.", 401);
  }

  if (access.status === "forbidden") {
    return errorResponse(
      "Your account is not authorized to view inquiries.",
      403,
    );
  }

  try {
    const inquiries = await prisma.projectInquiry.findMany({
      where: {
        archivedAt: null,
        ...(access.role === "CLIENT"
          ? { clientId: access.userId }
          : { developerId: access.userId }),
      },
      select: {
        id: true,
        title: true,
        description: true,
        requiredSkills: true,
        budget: true,
        preferredTimeline: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        developer: {
          select: {
            developerProfile: {
              select: { displayName: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json(
      {
        inquiries: inquiries.map((inquiry) =>
          toProjectInquiryView(inquiry, access.role),
        ),
      },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(
      "[inquiries] List failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return errorResponse(
      "We couldn't load inquiries. Please try again later.",
      500,
    );
  }
}

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return errorResponse("This request is not allowed.", 403);
  }

  let access: Awaited<ReturnType<typeof getInquiryAccess>>;

  try {
    access = await getInquiryAccess();
  } catch (error) {
    console.error(
      "[inquiries] Access check failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return errorResponse(
      "We couldn't send your inquiry. Please try again later.",
      500,
    );
  }

  if (access.status === "unauthenticated") {
    return errorResponse("Sign in to send an inquiry.", 401);
  }

  if (access.status === "forbidden") {
    return errorResponse(
      "Your account is not authorized to send inquiries.",
      403,
    );
  }

  if (access.role !== "CLIENT") {
    return errorResponse("Only clients can send inquiries.", 403);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse("Submit a valid inquiry.", 400);
  }

  const parsed = inquiryCreateSchema.safeParse(body);

  if (!parsed.success) {
    const flattenedErrors = parsed.error.flatten().fieldErrors;
    const fieldErrors: Record<string, string> = {};

    for (const [field, messages] of Object.entries(flattenedErrors)) {
      if (messages?.[0]) {
        fieldErrors[field] = messages[0];
      }
    }

    return Response.json(
      {
        error: "Please correct the highlighted fields.",
        fieldErrors,
      },
      { status: 400, headers: noStoreHeaders },
    );
  }

  try {
    const developerProfile = await prisma.developerProfile.findUnique({
      where: { id: parsed.data.developerProfileId },
      select: {
        userId: true,
        user: { select: { role: true } },
      },
    });

    if (!developerProfile || developerProfile.user.role !== "DEVELOPER") {
      return errorResponse("This developer profile is not available.", 404);
    }

    const inquiry = await prisma.projectInquiry.create({
      data: {
        clientId: access.userId,
        developerId: developerProfile.userId,
        title: parsed.data.title,
        description: parsed.data.description,
        requiredSkills: parsed.data.requiredSkills,
        budget: parsed.data.budget,
        preferredTimeline: parsed.data.preferredTimeline,
      },
      select: {
        id: true,
        title: true,
        description: true,
        requiredSkills: true,
        budget: true,
        preferredTimeline: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        developer: {
          select: {
            developerProfile: {
              select: { displayName: true },
            },
          },
        },
      },
    });

    revalidatePath("/dashboard/inquiries");

    return Response.json(
      { inquiry: toProjectInquiryView(inquiry, "CLIENT") },
      { status: 201, headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(
      "[inquiries] Create failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return errorResponse(
      "We couldn't send your inquiry. Please try again later.",
      500,
    );
  }
}
