import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  reviewId: z.string().min(1),
  text: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { reviewId, text } = schema.parse(await req.json());
    const owned = await prisma.review.findFirst({
      where: { id: reviewId, business: { ownerId: user.id } },
    });
    if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await prisma.review.update({
      where: { id: reviewId },
      data: { responseText: text, responded: true },
    });
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message === "UNAUTHENTICATED") return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
