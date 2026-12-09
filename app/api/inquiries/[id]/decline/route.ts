import { getInquiryAccess } from "@/lib/inquiryAccess";
import { toProjectInquiryView } from "@/lib/inquiryResponses";
import { inquiryIdSchema } from "@/lib/inquiryValidation";
import { isSameOriginMutation } from "@/lib/sameOrigin";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

type DeclineInquiryRouteContext = {
  params: Promise<{ id: string }>;
};

const noStoreHeaders = { "Cache-Control": "private, no-store" };

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status, headers: noStoreHeaders });
}

export async function POST(
  request: Request,
  { params }: DeclineInquiryRouteContext,
) {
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
      "We couldn't decline this inquiry. Please try again later.",
      500,
    );
  }

  if (access.status === "unauthenticated") {
    return errorResponse("Sign in to decline inquiries.", 401);
  }
  if (access.status === "forbidden") {
    return errorResponse(
      "Your account is not authorized to decline inquiries.",
      403,
    );
  }
  if (access.role !== "DEVELOPER") {
    return errorResponse("Only developers can decline inquiries.", 403);
  }

  const { id } = await params;
  const parsedId = inquiryIdSchema.safeParse(id);
  if (!parsedId.success) {
    return errorResponse("This inquiry is not available to decline.", 404);
  }

  try {
    const result = await prisma.projectInquiry.updateMany({
      where: {
        id: parsedId.data,
        developerId: access.userId,
        status: "PENDING",
        archivedAt: null,
      },
      data: { status: "DECLINED" },
    });

    if (result.count !== 1) {
      return errorResponse(
        "This inquiry is no longer available to decline.",
        404,
      );
    }

    const inquiry = await prisma.projectInquiry.findUnique({
      where: { id: parsedId.data },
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
            developerProfile: { select: { displayName: true } },
          },
        },
      },
    });

    if (!inquiry) {
      return errorResponse(
        "This inquiry is no longer available to decline.",
        404,
      );
    }

    revalidatePath("/dashboard/inquiries");
    return Response.json(
      { inquiry: toProjectInquiryView(inquiry, "DEVELOPER") },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(
      "[inquiries] Decline failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return errorResponse(
      "We couldn't decline this inquiry. Please try again later.",
      500,
    );
  }
}
