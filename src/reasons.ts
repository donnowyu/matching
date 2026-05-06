/**
 * `reasons` — produce 1–3 short, lowercase, soft-toned strings that explain
 * why two souls might vibe. Drawn deterministically from the strongest
 * factors in the score breakdown plus the per-axis ideology agreements.
 *
 * Voice contract (BRAND.md): quiet, warm, certain. Lowercase. No exclamation
 * marks. Never the word "match" as a verb.
 */

import type { Ideologies, VibeProfile } from "./types";
import { sharedTags } from "./overlap";
import { axisAgreements } from "./vibe-vector";
import type { VibeScoreBreakdown } from "./score";

/** Phrasing per ideology axis when both souls land high (>= 0.7). */
const HIGH_AXIS_PHRASES: Record<keyof Ideologies, string> = {
  spirituality: "you both move with a spiritual current",
  sustainability: "you both care about stewardship of the earth",
  family: "you both hold family close",
  career: "you're both on a serious build",
  adventure: "you both chase the unfamiliar",
  creativity: "you both make things",
  politics: "", // politics is centered, handled separately
  introversion: "you're both deep introverts",
  compassion: "you both lead with compassion",
  discipline: "you both keep a steady practice",
};

/** Phrasing per ideology axis when both souls land low (<= 0.3). */
const LOW_AXIS_PHRASES: Record<keyof Ideologies, string> = {
  spirituality: "you both keep your feet on the ground",
  sustainability: "",
  family: "",
  career: "",
  adventure: "you both like the slow, settled rhythm",
  creativity: "",
  politics: "",
  introversion: "you're both extroverts",
  compassion: "",
  discipline: "you both flow with spontaneity",
};

/** Format a list of tags into a soft "X and Y" or "X, Y, and Z" line. */
function softJoin(items: readonly string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

interface RankedReason {
  /** A higher weight bubbles a reason up. */
  weight: number;
  text: string;
}

/**
 * Produce 1–3 short reasons for surfacing this match.
 * Returns an empty array only when both profiles share literally nothing.
 */
export function reasons(
  a: Readonly<VibeProfile>,
  b: Readonly<VibeProfile>,
  breakdown: Readonly<VibeScoreBreakdown>,
  options?: { limit?: number },
): string[] {
  const limit = options?.limit ?? 3;
  const ranked: RankedReason[] = [];

  // Shared values are the loudest social signal.
  const sv = sharedTags(a.values, b.values);
  if (sv.length > 0) {
    const top = sv.slice(0, 3);
    ranked.push({
      weight: 1.0 + 0.05 * top.length,
      text: `you both value ${softJoin(top)}`,
    });
  }

  // Shared passions read as warm and concrete.
  const sp = sharedTags(a.passions, b.passions);
  if (sp.length > 0) {
    const top = sp.slice(0, 3);
    ranked.push({
      weight: 0.95 + 0.05 * top.length,
      text: `you both move on ${softJoin(top)}`,
    });
  }

  // Axis-level agreements — surface when both souls fall in the same band
  // (both high or both low) AND the gap between them isn't huge.
  const agree = axisAgreements(a.ideologies, b.ideologies);
  for (const axis of Object.keys(agree) as (keyof Ideologies)[]) {
    if (axis === "politics") continue;
    const av = a.ideologies[axis];
    const bv = b.ideologies[axis];
    if (typeof av !== "number" || typeof bv !== "number") continue;
    const agreement = agree[axis];
    if (agreement < 0.7) continue; // require reasonable alignment

    if (av >= 0.7 && bv >= 0.7) {
      const phrase = HIGH_AXIS_PHRASES[axis];
      // Bonus for extreme alignment: when both souls land >= 0.85,
      // the truth is loud and should bubble up over softer agreements.
      const extreme = av >= 0.85 && bv >= 0.85 ? 0.1 : 0;
      if (phrase) ranked.push({ weight: 0.6 + agreement * 0.2 + extreme, text: phrase });
    } else if (av <= 0.3 && bv <= 0.3) {
      const phrase = LOW_AXIS_PHRASES[axis];
      const extreme = av <= 0.15 && bv <= 0.15 ? 0.1 : 0;
      if (phrase) ranked.push({ weight: 0.55 + agreement * 0.2 + extreme, text: phrase });
    }
  }

  // Embedding closeness — only surface as reason when no other reasons exist
  // and embedding similarity is genuinely high.
  if (breakdown.embeddingUsed && breakdown.embedding >= 0.8) {
    ranked.push({
      weight: 0.4,
      text: "you write about the world in a similar key",
    });
  }

  // Diet alignment is a meaningful daily-life signal but quieter than values.
  if (a.diet && b.diet && a.diet === b.diet && a.diet !== "omnivore") {
    ranked.push({ weight: 0.5, text: `you both eat ${a.diet}` });
  }

  // Sort by weight desc, dedupe by text, cap to limit.
  ranked.sort((x, y) => y.weight - x.weight);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of ranked) {
    if (seen.has(r.text)) continue;
    seen.add(r.text);
    out.push(r.text);
    if (out.length >= limit) break;
  }
  return out;
}
