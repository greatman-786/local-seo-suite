import { getClaude, CLAUDE_MODEL_FAST } from "./claude";

export type ReviewTone =
  | "professional"
  | "friendly"
  | "apologetic"
  | "grateful"
  | "solutions-focused";

export type ReviewContext = {
  businessName: string;
  category: string;
  authorName: string;
  rating: number;
  text: string;
  tone: ReviewTone;
};

const SYSTEM = `You write owner responses to customer reviews for local businesses.
Rules:
- Address the reviewer by first name (if a full name was given).
- Reference at least one specific thing they mentioned.
- Never offer compensation or promises the owner did not authorize.
- For ratings <= 3, acknowledge the concern, apologize without being defensive, and invite offline follow-up.
- For ratings >= 4, thank them, reinforce a brand value, and invite them back.
- Keep responses 60-110 words. No emojis unless the user message includes "use emojis".
- Output 3 distinct response options. Number them 1, 2, 3. No preamble.`;

export async function generateReviewResponses(ctx: ReviewContext): Promise<string[]> {
  const claude = getClaude();
  const userPrompt = `Business: ${ctx.businessName} (${ctx.category})
Reviewer: ${ctx.authorName}
Star rating: ${ctx.rating}/5
Review text:
"""
${ctx.text}
"""

Tone: ${ctx.tone}

Produce 3 response options.`;

  const msg = await claude.messages.create({
    model: CLAUDE_MODEL_FAST,
    max_tokens: 900,
    system: SYSTEM,
    messages: [{ role: "user", content: userPrompt }],
  });

  const textBlock = msg.content.find((c) => c.type === "text");
  if (!textBlock || textBlock.type !== "text") return [];
  return parseNumberedList(textBlock.text);
}

function parseNumberedList(text: string): string[] {
  const parts = text
    .split(/^\s*\d+[\).\:]\s*/m)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.slice(0, 3);
}

export function detectSentiment(rating: number): "positive" | "neutral" | "negative" {
  if (rating >= 4) return "positive";
  if (rating === 3) return "neutral";
  return "negative";
}
