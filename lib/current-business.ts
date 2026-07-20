import { prisma } from "./prisma";
import { requireUser } from "./session";

export async function getSelectedBusiness(bizParam?: string) {
  const user = await requireUser();
  const list = await prisma.business.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "asc" },
  });
  if (list.length === 0) return { user, business: null, all: list };
  const business = (bizParam && list.find((b) => b.id === bizParam)) || list[0];
  return { user, business, all: list };
}
