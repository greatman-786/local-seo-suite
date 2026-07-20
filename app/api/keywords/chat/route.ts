import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { chatAboutKeywords } from "@/lib/keyword-ai";

const schema = z.object({
  businessId: z.string().min(1),
  message: z.string().min(1),
  history: z.array(
    z.object({ role: z.enum(["user", "assistant"]), content: z.string() })
  ).default([]),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { businessId, message, history } = schema.parse(await req.json());
    const business = await prisma.business.findFirst({
      where: { id: businessId, ownerId: user.id },
    });
    if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    const reply = await chatAboutKeywords({
      business: {
        name: business.name,
        category: business.category,
        city: business.city,
        region: business.region,
        services: business.services,
        yearsInBusiness: business.yearsInBusiness,
        uniqueSellingPoints: business.uniqueSellingPoints,
        serviceRadius: business.serviceRadius,
      },
      history,
      userMessage: message,
    });
    return NextResponse.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
