/**
 * Engine constants. Any tweak to these changes the soul of the product —
 * keep them named, documented, and change-tracked.
 */

import type { Ideologies } from "./types";
import { IDEOLOGY_AXES } from "./types";

/**
 * Top-level vibe-score weights, in this exact order:
 *   [embedding, ideology, values, passions, intent]
 *
 * They sum to 1.0. When `embedding` is missing on either side, the engine
 * redistributes its share evenly across the other four (see `score.ts`).
 */
export const WEIGHTS = {
  embedding: 0.4,
  ideology: 0.2,
  values: 0.15,
  passions: 0.15,
  intent: 0.1,
} as const;

/**
 * Per-axis weights for ideology distance. Equal-weighted today; tuned in the
 * future from forward-conversation data. The order MUST match `IDEOLOGY_AXES`.
 *
 * Politics is *centered*: its raw value lives on -1..1 so we treat |delta|/2
 * before squaring (handled in `ideology-distance.ts`).
 */
export const IDEOLOGY_WEIGHTS: Readonly<Record<keyof Ideologies, number>> = {
  spirituality: 1,
  sustainability: 1,
  family: 1,
  career: 1,
  adventure: 1,
  creativity: 1,
  politics: 1,
  introversion: 1,
  compassion: 1,
  discipline: 1,
};

/**
 * Threshold below which a candidate match is filtered out of `rankCandidates`.
 * 0.45 keeps the discover feed clean — every surfaced soul should feel earned.
 */
export const RANK_MIN_SCORE = 0.45;

/** Default top-N for `rankCandidates`. */
export const RANK_DEFAULT_LIMIT = 25;

/**
 * If both souls list `relationship` AND ideology distance is below this,
 * `suggestedIntent` upgrades from friendship to relationship.
 */
export const RELATIONSHIP_IDEOLOGY_GATE = 0.4;

/** Re-export so reasons/scoring loops have one source of truth. */
export const AXES = IDEOLOGY_AXES;
