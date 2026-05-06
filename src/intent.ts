/**
 * `suggestedIntent` — pick the most appropriate `ConnectionIntent` for a
 * pair of profiles, using the spec's hierarchy:
 *
 *   1. relationship  — only if BOTH list it AND ideology distance < gate
 *   2. friendship    — both list it
 *   3. community     — fallback
 */

import type { ConnectionIntent, VibeProfile } from "./types";
import { RELATIONSHIP_IDEOLOGY_GATE } from "./constants";
import { ideologyDistance } from "./ideology-distance";
import { normTagSet } from "./normalize";

/**
 * Returns the suggested `ConnectionIntent` for two profiles.
 *
 * - `relationship` requires mutual interest AND tight ideology agreement
 *   (distance < `RELATIONSHIP_IDEOLOGY_GATE`).
 * - `friendship` requires mutual interest only.
 * - Otherwise falls back to `community` — the room-style "soft place" intent
 *   from the brand contract.
 */
export function suggestedIntent(
  a: Readonly<VibeProfile>,
  b: Readonly<VibeProfile>,
): ConnectionIntent {
  const sa = normTagSet(a.seeking);
  const sb = normTagSet(b.seeking);
  const both = (intent: ConnectionIntent) => sa.has(intent) && sb.has(intent);

  if (both("relationship")) {
    const dist = ideologyDistance(a, b);
    if (dist < RELATIONSHIP_IDEOLOGY_GATE) return "relationship";
  }
  if (both("friendship")) return "friendship";
  if (both("community")) return "community";

  // No mutual intent — fall back to the softest, most permissive option.
  return "community";
}
