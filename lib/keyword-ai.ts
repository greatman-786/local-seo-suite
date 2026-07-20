import { getClaude, CLAUDE_MODEL, extractJson } from "./claude";

export type BusinessContext = {
  name: string;
  category: string;
  city?: string | null;
  region?: string | null;
  services?: string | null;
  yearsInBusiness?: number | null;
  uniqueSellingPoints?: string | null;
  serviceRadius?: number | null;
  competitionLevel?: "low" | "medium" | "high";
};

export type SuggestedKeyword = {
  phrase: string;
  type: "short_tail" | "medium_tail" | "long_tail";
  intent: "transactional" | "informational" | "navigational" | "commercial";
  searchVolume: number;
  difficulty: number; // 0-100
  cpc: number;
  opportunityScore: number; // 0-100
  tier: 1 | 2 | 3 | 4;
  reasoning: string;
};

export type KeywordMix = {
  shortTailPct: number;
  mediumTailPct: number;
  longTailPct: number;
  rationale: string;
};

export type KeywordResearchResult = {
  detectedBusinessType: string;
  audienceInsight: string;
  recommendedMix: KeywordMix;
  keywords: SuggestedKeyword[];
  monthlyStrategy: Array<{
    phase: string;
    months: string;
    focus: string;
    targetKeywords: string[];
    expectedOutcome: string;
  }>;
  contentRecommendations: Array<{
    contentType: string;
    title: string;
    targetKeywords: string[];
    estimatedTraffic: number;
    reasoning: string;
  }>;
  warnings: string[];
};

const SYSTEM_PROMPT = `You are a senior local SEO strategist embedded in a SaaS platform. Your job is to analyze a small/local business and produce a concrete, prioritized keyword research strategy.

You must reason about:
- Business age and authority (newer = favor long-tail; older = mix short/medium)
- Competition level in the local market
- Service type (urgent/emergency = short-tail viable; niche/specialized = long-tail)
- Search intent (transactional > informational for early wins)
- Realistic monthly search volume estimates for a local market

Output ranges to use:
- Search volume: 10 to 50,000 monthly (be realistic; small-city niche queries are often 20-300)
- Difficulty: 0-100 (under 30 = easy, 30-60 = medium, 60+ = hard)
- CPC: 0.50 to 25.00 USD
- Opportunity score: 0-100 (high = good ratio of volume to difficulty for THIS business)
- Tier: 1=quick win (rank in 1-3 mo), 2=core authority (3-6 mo), 3=long-term (6-12 mo), 4=supporting content

ALWAYS return valid JSON matching the schema. No prose outside the JSON.`;

function buildPrompt(ctx: BusinessContext): string {
  return `Analyze this local business and produce a complete keyword research strategy.

BUSINESS PROFILE:
- Name: ${ctx.name}
- Category: ${ctx.category}
- Location: ${ctx.city ?? "unspecified"}${ctx.region ? `, ${ctx.region}` : ""}
- Services: ${ctx.services ?? "not specified"}
- Years in business: ${ctx.yearsInBusiness ?? "unknown"}
- Unique selling points: ${ctx.uniqueSellingPoints ?? "not specified"}
- Service radius (miles): ${ctx.serviceRadius ?? "unknown"}
- Estimated local competition level: ${ctx.competitionLevel ?? "medium"}

Return a JSON object with EXACTLY this schema:

{
  "detectedBusinessType": "<one-line categorization>",
  "audienceInsight": "<2-3 sentences about who searches for this and how>",
  "recommendedMix": {
    "shortTailPct": <0-100>,
    "mediumTailPct": <0-100>,
    "longTailPct": <0-100>,
    "rationale": "<2-3 sentences explaining why this mix fits THIS business>"
  },
  "keywords": [
    {
      "phrase": "<keyword phrase>",
      "type": "short_tail" | "medium_tail" | "long_tail",
      "intent": "transactional" | "informational" | "navigational" | "commercial",
      "searchVolume": <integer>,
      "difficulty": <0-100>,
      "cpc": <decimal>,
      "opportunityScore": <0-100>,
      "tier": 1 | 2 | 3 | 4,
      "reasoning": "<one sentence on why this keyword and tier>"
    }
    // Generate 15-20 keywords total. Mix should match recommendedMix.
    // Include at least 3 Tier-1 quick wins, 4 Tier-2 core, 2 Tier-3 long-term, 3 Tier-4 supporting.
    // Include city/neighborhood modifiers, "near me" variants, and at least 2 voice/question-style.
  ],
  "monthlyStrategy": [
    {
      "phase": "Foundation",
      "months": "Month 1-2",
      "focus": "<what to do>",
      "targetKeywords": ["<phrase>", "<phrase>"],
      "expectedOutcome": "<measurable expectation>"
    }
    // 3 phases total: Foundation, Authority Building, Expansion
  ],
  "contentRecommendations": [
    {
      "contentType": "blog_post" | "service_page" | "faq" | "location_page" | "guide",
      "title": "<suggested title>",
      "targetKeywords": ["<phrase>"],
      "estimatedTraffic": <integer monthly>,
      "reasoning": "<why create this>"
    }
    // 4-6 content pieces
  ],
  "warnings": [
    // 0-3 honest warnings, e.g. "Short-tail not advised in first 6 months given competition level"
  ]
}

CRITICAL:
- Percentages in recommendedMix MUST sum to 100.
- searchVolume and difficulty must be REALISTIC for a local market (not national).
- Tailor keywords specifically to the city/region given.
- Return ONLY the JSON object. No markdown fences, no commentary.`;
}

export async function generateKeywordResearch(
  ctx: BusinessContext
): Promise<KeywordResearchResult> {
  const claude = getClaude();
  const message = await claude.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildPrompt(ctx) }],
  });

  const textBlock = message.content.find((c) => c.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude returned no text content");
  }
  const result = extractJson<KeywordResearchResult>(textBlock.text);
  validateResult(result);
  return result;
}

function validateResult(r: KeywordResearchResult) {
  if (!Array.isArray(r.keywords) || r.keywords.length === 0) {
    throw new Error("AI response missing keywords");
  }
  if (!r.recommendedMix) throw new Error("AI response missing recommendedMix");
  const mixSum =
    (r.recommendedMix.shortTailPct ?? 0) +
    (r.recommendedMix.mediumTailPct ?? 0) +
    (r.recommendedMix.longTailPct ?? 0);
  if (Math.abs(mixSum - 100) > 5) {
    // Normalize rather than fail — model occasionally drifts a few points.
    const factor = 100 / mixSum;
    r.recommendedMix.shortTailPct = Math.round(r.recommendedMix.shortTailPct * factor);
    r.recommendedMix.mediumTailPct = Math.round(r.recommendedMix.mediumTailPct * factor);
    r.recommendedMix.longTailPct =
      100 - r.recommendedMix.shortTailPct - r.recommendedMix.mediumTailPct;
  }
}

export type ConversationMessage = { role: "user" | "assistant"; content: string };

const CHAT_SYSTEM = `You are a friendly, sharp local SEO advisor inside a SaaS tool. The user is a local business owner or marketer.
Be concise, specific, and use actual numbers when reasoning. Refer to the user's business profile (provided as context) when relevant.
If asked about a specific keyword, estimate: search volume (local), difficulty (0-100), intent, and give a YES/NO/MAYBE recommendation with a one-line reason.
Format with short paragraphs and bullet points. No filler.`;

export async function chatAboutKeywords(opts: {
  business: BusinessContext;
  history: ConversationMessage[];
  userMessage: string;
}): Promise<string> {
  const claude = getClaude();
  const businessSummary = `Business context:
- ${opts.business.name} (${opts.business.category})
- Location: ${opts.business.city ?? "?"}, ${opts.business.region ?? "?"}
- Services: ${opts.business.services ?? "?"}
- Years in business: ${opts.business.yearsInBusiness ?? "?"}
- Competition level: ${opts.business.competitionLevel ?? "medium"}`;

  const message = await claude.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    system: `${CHAT_SYSTEM}\n\n${businessSummary}`,
    messages: [
      ...opts.history.map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: opts.userMessage },
    ],
  });

  const textBlock = message.content.find((c) => c.type === "text");
  if (!textBlock || textBlock.type !== "text") return "(no response)";
  return textBlock.text;
}
