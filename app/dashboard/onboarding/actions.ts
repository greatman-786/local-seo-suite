"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { redirect } from "next/navigation";

export async function createBusinessAction(formData: FormData) {
  const user = await requireUser();

  const numField = (k: string) => {
    const v = formData.get(k);
    if (v == null || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const strField = (k: string) => {
    const v = formData.get(k);
    return v ? String(v).trim() : null;
  };

  const name = strField("name");
  const category = strField("category");
  const city = strField("city");
  if (!name || !category || !city) redirect("/dashboard/onboarding?error=missing");

  const biz = await prisma.business.create({
    data: {
      ownerId: user.id,
      name: name!,
      category: category!,
      website: strField("website"),
      phone: strField("phone"),
      addressLine: strField("addressLine"),
      city: city!,
      region: strField("region"),
      postalCode: strField("postalCode"),
      serviceRadius: numField("serviceRadius"),
      yearsInBusiness: numField("yearsInBusiness"),
      services: strField("services"),
      uniqueSellingPoints: strField("uniqueSellingPoints"),
      description: strField("description"),
    },
  });
  redirect(`/dashboard?biz=${biz.id}`);
}
