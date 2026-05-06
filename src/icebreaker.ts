/**
 * `icebreaker` — pure, deterministic templated icebreaker generator.
 *
 * The AI-powered icebreaker lives in a Supabase edge function and uses
 * `buildIcebreakerPrompt` from `prompts.ts`. THIS file is the deterministic
 * fallback that runs when:
 *   - the edge function is unavailable,
 *   - the LLM produces unsafe / off-tone output, or
 *   - we want a baseline to evaluate the LLM against.
 *
 * Voice: lowercase, soft, specific. Short. Never asks more than one question.
 * Never references looks. Always rooted in something the two profiles
 * actually share.
 */

import type { ConnectionIntent, VibeProfile } from "./types";
import { sharedTags } from "./overlap";
import { axisAgreements } from "./vibe-vector";

export interface IcebreakerInput {
  /** The profile sending the icebreaker (the receiver opens the chat). */
  from: Readonly<VibeProfile>;
  /** The profile receiving the icebreaker. */
  to: Readonly<VibeProfile>;
  /** Optional: the intent the connection was created under. */
  intent?: ConnectionIntent;
}

/**
 * Pick a single shared tag from `from` and `to`, prioritizing values over
 * passions over diet. Returns null if there's nothing to anchor on.
 */
function pickAnchor(input: IcebreakerInput):
  | { kind: "value"; tag: string }
  | { kind: "passion"; tag: string }
  | { kind: "diet"; tag: string }
  | null {
  const sv = sharedTags(input.from.values, input.to.values);
  if (sv.length > 0 && sv[0]) return { kind: "value", tag: sv[0] };
  const sp = sharedTags(input.from.passions, input.to.passions);
  if (sp.length > 0 && sp[0]) return { kind: "passion", tag: sp[0] };
  if (
    input.from.diet &&
    input.to.diet &&
    input.from.diet === input.to.diet &&
    input.from.diet !== "omnivore"
  ) {
    return { kind: "diet", tag: input.from.diet };
  }
  return null;
}

/**
 * Pure deterministic icebreaker. Same inputs always produce the same string.
 * Returns a single line of 30–180 chars, lowercase, ending in either `?`
 * or `.`.
 */
export function icebreaker(input: IcebreakerInput): string {
  const anchor = pickAnchor(input);
  const introvertish =
    (input.from.ideologies.introversion ?? 0.5) >= 0.6 &&
    (input.to.ideologies.introversion ?? 0.5) >= 0.6;
  const compassionate = (() => {
    const agree = axisAgreements(input.from.ideologies, input.to.ideologies);
    return (
      agree.compassion >= 0.85 &&
      (input.from.ideologies.compassion ?? 0) >= 0.7 &&
      (input.to.ideologies.compassion ?? 0) >= 0.7
    );
  })();

  if (anchor?.kind === "value") {
    if (compassionate) {
      return `you both hold ${anchor.tag} close — when did it become non-negotiable for you?`;
    }
    return `${anchor.tag} keeps showing up for both of you. what does it look like in your week?`;
  }

  if (anchor?.kind === "passion") {
    if (introvertish) {
      return `quiet question: what's your favorite slow ${anchor.tag} memory?`;
    }
    return `you both move on ${anchor.tag}. what got you started?`;
  }

  if (anchor?.kind === "diet") {
    return `you both eat ${anchor.tag}. what's the meal you keep coming back to?`;
  }

  // No shared anchor — fall back to a soft, intent-shaped opener.
  switch (input.intent) {
    case "relationship":
      return "what does a quiet good day look like for you lately?";
    case "community":
      return "what kind of room would you build if you could?";
    case "friendship":
    default:
      return "what's something true about you that took a while to admit?";
  }
}
