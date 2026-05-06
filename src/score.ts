/**
 * `vibeScore` — the heart of the engine.
 *
 *   vibeScore = w1·cosine(embeddingA, embeddingB)
 *             + w2·(1 - ideologyDistance(a, b))
 *             + w3·jaccard(valuesA, valuesB)
 *             + w4·jaccard(passionsA, passionsB)
 *             + w5·intentOverlap(seekingA, seekingB)
 *
 * Default weights = [0.40, 0.20, 0.15, 0.15, 0.10].
 *
 * If embedding is missing on either side, its weight is redistributed evenly
 * (proportional to existing share) across the remaining four. The function
 * is pure and deterministic — same inputs always give the same output and
 * breakdown.
 */

import type { VibeProfile } from "./types";
import { WEIGHTS } from "./constants";
import { canCompareEmbeddings, cosine } from "./cosine";
import { ideologyDistance } from "./ideology-distance";
import { intentOverlap, jaccard } from "./overlap";
import { clamp01, redistributeWeights, round } from "./normalize";

/** Per-factor breakdown returned alongside the headline score. */
export interface VibeScoreBreakdown {
  /** [0, 1] cosine similarity between embeddings, or 0 if not comparable. */
  embedding: number;
  /** [0, 1] = 1 - ideology distance. */
  ideology: number;
  /** [0, 1] jaccard similarity over values. */
  values: number;
  /** [0, 1] jaccard similarity over passions. */
  passions: number;
  /** [0, 1] jaccard-style overlap of seeking intents. */
  intent: number;
  /** True when an embedding term contributed (both sides present + same length). */
  embeddingUsed: boolean;
  /**
   * The actual weights applied. Sums to 1 across the four-or-five active
   * factors. Stored on each match for explainability / future re-tuning.
   */
  weights: {
    embedding: number;
    ideology: number;
    values: number;
    passions: number;
    intent: number;
  };
}

export interface VibeScoreResult {
  /** Headline score in [0, 1]. */
  score: number;
  breakdown: VibeScoreBreakdown;
}

/**
 * Compute the vibe score between two profiles. Order-independent.
 *
 * The function never reads from `Math.random` and never mutates its inputs.
 * Outputs are rounded to 4 decimal places at the boundary so snapshots stay
 * stable across architectures.
 */
export function vibeScore(
  a: Readonly<VibeProfile>,
  b: Readonly<VibeProfile>,
): VibeScoreResult {
  // Per-factor raw similarities.
  const embeddingUsable = canCompareEmbeddings(a.embedding, b.embedding);
  const embedding = embeddingUsable
    ? cosine(a.embedding ?? [], b.embedding ?? [])
    : 0;
  const ideology = clamp01(1 - ideologyDistance(a, b));
  const values = jaccard(a.values, b.values);
  const passions = jaccard(a.passions, b.passions);
  const intent = intentOverlap(a.seeking, b.seeking);

  // If embedding is unusable, redistribute its weight share across the rest.
  const excluded = new Set<keyof typeof WEIGHTS>();
  if (!embeddingUsable) excluded.add("embedding");
  const weights = redistributeWeights(WEIGHTS, excluded);

  const total =
    weights.embedding * embedding +
    weights.ideology * ideology +
    weights.values * values +
    weights.passions * passions +
    weights.intent * intent;

  const score = round(clamp01(total));

  return {
    score,
    breakdown: {
      embedding: round(embedding),
      ideology: round(ideology),
      values: round(values),
      passions: round(passions),
      intent: round(intent),
      embeddingUsed: embeddingUsable,
      weights: {
        embedding: round(weights.embedding),
        ideology: round(weights.ideology),
        values: round(weights.values),
        passions: round(weights.passions),
        intent: round(weights.intent),
      },
    },
  };
}
