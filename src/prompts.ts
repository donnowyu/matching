/**
 * `buildIcebreakerPrompt` — pure string-builder used by the Anthropic-driven
 * edge function (`supabase/functions/generate-icebreaker`). Lives here so the
 * edge function can import a deterministic, unit-tested prompt without
 * pulling in the AI SDK at this layer.
 *
 * The output is a `{ system, user }` pair ready to feed `messages.create`.
 *
 * Voice contract (BRAND.md):
 * - lowercase
 * - quiet, warm, certain — never bubbly or salesy
 * - the words "match" (as a verb), "swipe", "spark", "chemistry test",
 *   "the one" are *banned*
 * - never reference looks; the engine is text-only and that's the promise
 * - one sentence, ending in `?` or `.`
 */

import type { ConnectionIntent, VibeProfile } from "./types";
import { sharedTags } from "./overlap";

export interface BuildIcebreakerPromptInput {
  from: Readonly<VibeProfile>;
  to: Readonly<VibeProfile>;
  intent?: ConnectionIntent;
}

export interface IcebreakerPrompt {
  system: string;
  user: string;
}

const SYSTEM_PROMPT = [
  "you write the first message between two souls who just vibed on soulmate.",
  "soulmate connects people by what they believe, what they love, and how they speak about the world — never by looks. photos are still hidden when this message is written.",
  "voice: quiet, warm, certain. lowercase. one sentence. specific not generic. ends in `?` or `.`. between 40 and 180 characters.",
  "rules:",
  "- never use the words: match (as a verb), swipe, hot, hookup, spark, chemistry, the one.",
  "- never reference looks, photos, or attractiveness.",
  "- root the line in something the two profiles actually share (a value, a passion, a way of moving through the world).",
  "- ask at most one question; or make a soft observation that invites a reply.",
  "- never compliment the other person on traits you don't know (kind, smart, beautiful, etc.).",
  "- output only the line itself. no quotes, no preamble, no closing.",
].join("\n");

function describeProfile(p: Readonly<VibeProfile>): string {
  const lines: string[] = [];
  if (p.values.length > 0) {
    lines.push(`values: ${p.values.slice(0, 5).join(", ")}`);
  }
  if (p.passions.length > 0) {
    lines.push(`passions: ${p.passions.slice(0, 5).join(", ")}`);
  }
  if (p.diet) lines.push(`diet: ${p.diet}`);
  if (p.loveLanguage) lines.push(`love language: ${p.loveLanguage}`);
  if (p.manifesto) lines.push(`manifesto: ${p.manifesto}`);
  if (p.prompts.length > 0) {
    const sample = p.prompts.slice(0, 2).map((q) => `- ${q.question}\n  ${q.answer}`);
    lines.push(`prompts:\n${sample.join("\n")}`);
  }
  return lines.join("\n");
}

/**
 * Build the system + user messages for the icebreaker LLM call. Pure: no I/O,
 * no Date.now, no Math.random. Same inputs ⇒ identical strings.
 */
export function buildIcebreakerPrompt(
  input: BuildIcebreakerPromptInput,
): IcebreakerPrompt {
  const sv = sharedTags(input.from.values, input.to.values);
  const sp = sharedTags(input.from.passions, input.to.passions);

  const intent = input.intent ?? "friendship";

  const userMessage = [
    `intent: ${intent}`,
    sv.length > 0 ? `shared values: ${sv.join(", ")}` : "shared values: (none)",
    sp.length > 0 ? `shared passions: ${sp.join(", ")}` : "shared passions: (none)",
    "",
    "soul A (the one writing):",
    describeProfile(input.from),
    "",
    "soul B (the one receiving):",
    describeProfile(input.to),
    "",
    "write the opening line.",
  ].join("\n");

  return { system: SYSTEM_PROMPT, user: userMessage };
}
