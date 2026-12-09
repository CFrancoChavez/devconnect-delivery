import { getInquiryAccess } from "@/lib/inquiryAccess";
import { inquiryIdSchema, inquiryUpdateSchema } from "@/lib/inquiryValidation";
import { isSameOriginMutation } from "@/lib/sameOrigin";
import { prisma } from "@/lib/prisma";
import { toProjectInquiryView } from "@/lib/inquiryResponses";
import { revalidatePath } from "next/cache";

type InquiryRouteContext = {
  params: Promise<{ id: string }>;
};

const noStoreHeaders = { "Cache-Control": "private, no-store" };

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status, headers: noStoreHeaders });
}

export async function PATCH(request: Request, { params }: InquiryRouteContext) {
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
      "We couldn't update this inquiry. Please try again later.",
      500,
    );
  }

  if (access.status === "unauthenticated") {
    return errorResponse("Sign in to update inquiries.", 401);
  }
  if (access.status === "forbidden") {
    return errorResponse(
      "Your account is not authorized to update inquiries.",
      403,
    );
  }
  if (access.role !== "CLIENT") {
    return errorResponse("Only clients can update inquiries.", 403);
  }

  const { id } = await params;
  const parsedId = inquiryIdSchema.safeParse(id);
  if (!parsedId.success) {
    return errorResponse("This inquiry is not available to update.", 404);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Submit valid inquiry details.", 400);
  }

  const parsedBody = inquiryUpdateSchema.safeParse(body);
  if (!parsedBody.success) {
    const flattenedErrors = parsedBody.error.flatten().fieldErrors;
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
    const result = await prisma.projectInquiry.updateMany({
      where: {
        id: parsedId.data,
        clientId: access.userId,
        status: "PENDING",
        archivedAt: null,
      },
      data: parsedBody.data,
    });

    if (result.count !== 1) {
      return errorResponse(
        "This inquiry is no longer available to update.",
        404,
      );
    }

    const inquiry = await prisma.projectInquiry.findFirst({
      where: {
        id: parsedId.data,
        clientId: access.userId,
        archivedAt: null,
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
            developerProfile: { select: { displayName: true } },
          },
        },
      },
    });

    if (!inquiry) {
      return errorResponse(
        "This inquiry is no longer available to update.",
        404,
      );
    }

    revalidatePath("/dashboard/inquiries");
    return Response.json(
      { inquiry: toProjectInquiryView(inquiry, "CLIENT") },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(
      "[inquiries] Update failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return errorResponse(
      "We couldn't update this inquiry. Please try again later.",
      500,
    );
  }
}
