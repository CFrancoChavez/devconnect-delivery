import "server-only";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getDeveloperAccess() {
  const session = await auth();

  if (!session?.user?.id) {
    return { status: "unauthenticated" } as const;
  }

  const account = await prisma.userAccount.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (session.user.role !== "DEVELOPER" || account?.role !== "DEVELOPER") {
    return { status: "forbidden" } as const;
  }

  return { status: "authorized", userId: session.user.id } as const;
}
