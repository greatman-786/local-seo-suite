"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { mockGbpAudit } from "@/lib/mock-providers";
import { redirect } from "next/navigation";

export async function runGbpAuditAction(formData: FormData) {
  const user = await requireUser();
  const businessId = String(formData.get("businessId") ?? "");
  const business = await prisma.business.findFirst({
    where: { id: businessId, ownerId: user.id },
  });
  if (!business) redirect("/dashboard");

  // Real implementation: call Google Business Profile API.
  // For MVP, use the deterministic mock provider.
  const data = mockGbpAudit(business!);

  await prisma.gbpAudit.create({
    data: {
      businessId: business!.id,
      completenessScore: data.completenessScore,
      categoryScore: data.categoryScore,
      photosScore: data.photosScore,
      reviewsScore: data.reviewsScore,
      postsScore: data.postsScore,
      qaScore: data.qaScore,
      attributesScore: data.attributesScore,
      findingsJson: JSON.stringify(data.findings),
    },
  });

  redirect(`/dashboard/gbp?biz=${business!.id}`);
}
