import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { generateReviewResponses } from "@/lib/review-ai";

const schema = z.object({
  reviewId: z.string().min(1),
  tone: z.enum(["professional", "friendly", "apologetic", "grateful", "solutions-focused"]),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { reviewId, tone } = schema.parse(await req.json());

    const review = await prisma.review.findFirst({
      where: { id: reviewId, business: { ownerId: user.id } },
      include: { business: true },
    });
    if (!review) return NextResponse.json({ error: "Review not found" }, { status: 404 });

    const responses = await generateReviewResponses({
      businessName: review.business.name,
      category: review.business.category,
      authorName: review.authorName,
      rating: review.rating,
      text: review.text,
      tone,
    });

    return NextResponse.json({ responses });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message === "UNAUTHENTICATED") return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
