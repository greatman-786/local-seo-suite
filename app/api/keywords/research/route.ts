import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { generateKeywordResearch } from "@/lib/keyword-ai";

const schema = z.object({
  businessId: z.string().min(1),
  competitionLevel: z.enum(["low", "medium", "high"]).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const { businessId, competitionLevel } = schema.parse(body);

    const business = await prisma.business.findFirst({
      where: { id: businessId, ownerId: user.id },
    });
    if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    const result = await generateKeywordResearch({
      name: business.name,
      category: business.category,
      city: business.city,
      region: business.region,
      services: business.services,
      yearsInBusiness: business.yearsInBusiness,
      uniqueSellingPoints: business.uniqueSellingPoints,
      serviceRadius: business.serviceRadius,
      competitionLevel: competitionLevel ?? "medium",
    });

    await prisma.keywordStrategy.create({
      data: {
        businessId: business.id,
        summary: result.detectedBusinessType,
        payloadJson: JSON.stringify(result),
      },
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }
    console.error("keyword research error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
