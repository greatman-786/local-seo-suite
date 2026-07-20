"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { mockCitationScan } from "@/lib/mock-providers";
import { redirect } from "next/navigation";

export async function runCitationScanAction(formData: FormData) {
  const user = await requireUser();
  const businessId = String(formData.get("businessId") ?? "");
  const business = await prisma.business.findFirst({
    where: { id: businessId, ownerId: user.id },
  });
  if (!business) redirect("/dashboard");

  const data = mockCitationScan(business!);

  await prisma.$transaction([
    prisma.citation.deleteMany({ where: { businessId: business!.id } }),
    ...data.map((c) =>
      prisma.citation.create({
        data: {
          businessId: business!.id,
          directory: c.directory,
          url: c.url,
          napName: c.napName,
          napAddress: c.napAddress,
          napPhone: c.napPhone,
          napWebsite: c.napWebsite,
          consistent: c.consistent,
          authority: c.authority,
          status: c.status,
          tier: c.tier,
        },
      })
    ),
  ]);

  redirect(`/dashboard/citations?biz=${business!.id}`);
}
