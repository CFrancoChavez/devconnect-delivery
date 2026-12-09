import "server-only";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getInquiryAccess() {
  const session = await auth();

  if (!session?.user?.id) {
    return { status: "unauthenticated" } as const;
  }

  const account = await prisma.userAccount.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!account || account.role !== session.user.role) {
    return { status: "forbidden" } as const;
  }

  return {
    status: "authorized",
    userId: session.user.id,
    role: account.role,
  } as const;
}
