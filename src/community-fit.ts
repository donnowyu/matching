/**
 * `scoreCommunityFit` — how well a single profile fits a community room.
 *
 * The community has up to three (optional) centroids:
 *   - `centroidValues` — Jaccard against profile.values
 *   - `centroidPassions` — Jaccard against profile.passions
 *   - `centroidIdeology` — `1 - ideologyDistance` against profile.ideologies
 *
 * The fit score is a weighted average of whichever centroids are present.
 * If none are present, returns 0 — we don't surface fits we can't explain.
 *
 * Default weights inside this module: values=0.45, passions=0.35,
 * ideology=0.20 — values dominate because that's what defines a room
 * (per BRAND.md: "rooms — communities form around shared values").
 */

import type { Community, VibeProfile } from "./types";
import { ideologyDistanceFromMaps } from "./ideology-distance";
import { jaccard } from "./overlap";
import { clamp01, redistributeWeights, round } from "./normalize";

const COMMUNITY_FIT_WEIGHTS = {
  values: 0.45,
  passions: 0.35,
  ideology: 0.2,
} as const;

export interface CommunityFitBreakdown {
  values: number;
  passions: number;
  ideology: number;
  weights: { values: number; passions: number; ideology: number };
}

export interface CommunityFitResult {
  fit: number;
  breakdown: CommunityFitBreakdown;
}

/** Compute fit + breakdown. */
export function scoreCommunityFit(
  profile: Readonly<VibeProfile>,
  community: Readonly<
    Pick<Community, "centroidValues" | "centroidPassions" | "centroidIdeology">
  >,
): CommunityFitResult {
  const hasValues = community.centroidValues && community.centroidValues.length > 0;
  const hasPassions = community.centroidPassions && community.centroidPassions.length > 0;
  const hasIdeology =
    community.centroidIdeology !== undefined &&
    community.centroidIdeology !== null &&
    Object.keys(community.centroidIdeology).length > 0;

  // If a centroid is absent, drop its weight and redistribute to the rest.
  const excluded = new Set<keyof typeof COMMUNITY_FIT_WEIGHTS>();
  if (!hasValues) excluded.add("values");
  if (!hasPassions) excluded.add("passions");
  if (!hasIdeology) excluded.add("ideology");
  if (excluded.size === 3) {
    return {
      fit: 0,
      breakdown: {
        values: 0,
        passions: 0,
        ideology: 0,
        weights: { values: 0, passions: 0, ideology: 0 },
      },
    };
  }
  const weights = redistributeWeights(COMMUNITY_FIT_WEIGHTS, excluded);

  const valuesScore = hasValues ? jaccard(profile.values, community.centroidValues) : 0;
  const passionsScore = hasPassions
    ? jaccard(profile.passions, community.centroidPassions)
    : 0;
  const ideologyScore = hasIdeology
    ? clamp01(1 - ideologyDistanceFromMaps(profile.ideologies, community.centroidIdeology))
    : 0;

  const fit = clamp01(
    weights.values * valuesScore +
      weights.passions * passionsScore +
      weights.ideology * ideologyScore,
  );

  return {
    fit: round(fit),
    breakdown: {
      values: round(valuesScore),
      passions: round(passionsScore),
      ideology: round(ideologyScore),
      weights: {
        values: round(weights.values),
        passions: round(weights.passions),
        ideology: round(weights.ideology),
      },
    },
  };
}
