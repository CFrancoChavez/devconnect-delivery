import { getInquiryAccess } from "@/lib/inquiryAccess";
import { inquiryIdSchema } from "@/lib/inquiryValidation";
import { isSameOriginMutation } from "@/lib/sameOrigin";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

type ArchiveInquiryRouteContext = {
  params: Promise<{ id: string }>;
};

const noStoreHeaders = { "Cache-Control": "private, no-store" };

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status, headers: noStoreHeaders });
}

export async function POST(
  request: Request,
  { params }: ArchiveInquiryRouteContext,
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
      "We couldn't archive this inquiry. Please try again later.",
      500,
    );
  }

  if (access.status === "unauthenticated") {
    return errorResponse("Sign in to archive inquiries.", 401);
  }
  if (access.status === "forbidden") {
    return errorResponse(
      "Your account is not authorized to archive inquiries.",
      403,
    );
  }
  if (access.role !== "CLIENT") {
    return errorResponse("Only clients can archive inquiries.", 403);
  }

  const { id } = await params;
  const parsedId = inquiryIdSchema.safeParse(id);
  if (!parsedId.success) {
    return errorResponse("This inquiry is not available to archive.", 404);
  }

  try {
    const archivedAt = new Date();
    const result = await prisma.projectInquiry.updateMany({
      where: {
        id: parsedId.data,
        clientId: access.userId,
        status: "PENDING",
        archivedAt: null,
      },
      data: { archivedAt },
    });

    if (result.count !== 1) {
      return errorResponse(
        "This inquiry is no longer available to archive.",
        404,
      );
    }

    revalidatePath("/dashboard/inquiries");
    return Response.json(
      { archivedAt: archivedAt.toISOString() },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(
      "[inquiries] Archive failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return errorResponse(
      "We couldn't archive this inquiry. Please try again later.",
      500,
    );
  }
}
