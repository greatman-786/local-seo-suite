import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;

export function getClaude(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to .env to use AI features."
    );
  }
  if (!_client) {
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return _client;
}

export const CLAUDE_MODEL = "claude-opus-4-7";
export const CLAUDE_MODEL_FAST = "claude-haiku-4-5-20251001";

/** Extracts a JSON object from Claude output, even if wrapped in prose/code fences. */
export function extractJson<T = unknown>(text: string): T {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (fenceMatch ? fenceMatch[1] : text).trim();
  // Find the first { ... } block by scanning braces.
  const start = candidate.indexOf("{");
  const lastClose = candidate.lastIndexOf("}");
  if (start === -1 || lastClose === -1) {
    throw new Error("No JSON object found in model output");
  }
  const slice = candidate.slice(start, lastClose + 1);
  return JSON.parse(slice) as T;
}
