import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  businessId: z.string().min(1),
  keywords: z.array(
    z.object({
      phrase: z.string(),
      type: z.enum(["short_tail", "medium_tail", "long_tail"]),
      intent: z.enum(["transactional", "informational", "navigational", "commercial"]),
      searchVolume: z.number().int(),
      difficulty: z.number().int(),
      cpc: z.number(),
      opportunityScore: z.number().int(),
      tier: z.number().int().min(1).max(4),
      reasoning: z.string().optional(),
    })
  ),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { businessId, keywords } = schema.parse(await req.json());

    const business = await prisma.business.findFirst({
      where: { id: businessId, ownerId: user.id },
    });
    if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    const created = await prisma.$transaction(
      keywords.map((k) =>
        prisma.keyword.create({
          data: {
            businessId: business.id,
            phrase: k.phrase,
            type: k.type,
            intent: k.intent,
            searchVolume: k.searchVolume,
            difficulty: k.difficulty,
            cpc: k.cpc,
            opportunityScore: k.opportunityScore,
            tier: k.tier,
            reasoning: k.reasoning ?? null,
            status: "tracking",
            source: "ai",
          },
        })
      )
    );

    return NextResponse.json({ count: created.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
