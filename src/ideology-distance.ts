/**
 * Weighted Euclidean distance across the ten ideology axes, normalized to
 * [0, 1]. The matching engine consumes `1 - ideologyDistance(a, b)` so larger
 * means "closer ideologies".
 *
 * - Each axis uses its native scale (0..1 for most, -1..1 for politics).
 * - Politics is centered: we use `|delta| / 2` so its squared term stays in
 *   the same [0, 1] range as everything else (per spec).
 * - Per-axis weights live in `IDEOLOGY_WEIGHTS` (constants.ts); they can be
 *   tuned without touching this code.
 * - The final result is divided by sqrt(sum(weights)) so that even weights
 *   recover the simple `1/sqrt(N)` normalization (= sqrt(10) for N=10).
 */

import type { Ideologies, VibeProfile } from "./types";
import { AXES, IDEOLOGY_WEIGHTS } from "./constants";
import { clamp01 } from "./normalize";
import { encodeIdeologies } from "./vibe-vector";

/**
 * Returns the normalized weighted-Euclidean distance in [0, 1] between two
 * profiles' ideology vectors. 0 = identical, 1 = maximally far.
 */
export function ideologyDistance(
  a: Readonly<Pick<VibeProfile, "ideologies">> | undefined,
  b: Readonly<Pick<VibeProfile, "ideologies">> | undefined,
): number {
  return ideologyDistanceFromMaps(a?.ideologies, b?.ideologies);
}

/** Lower-level entry — accepts partial ideology maps directly. */
export function ideologyDistanceFromMaps(
  a: Readonly<Partial<Ideologies>> | undefined,
  b: Readonly<Partial<Ideologies>> | undefined,
): number {
  const va = encodeIdeologies(a);
  const vb = encodeIdeologies(b);
  let sumSq = 0;
  let sumW = 0;
  for (let i = 0; i < AXES.length; i++) {
    const axis = AXES[i] as keyof Ideologies;
    const w = IDEOLOGY_WEIGHTS[axis];
    sumW += w;
    let delta = Math.abs((va[i] ?? 0) - (vb[i] ?? 0));
    if (axis === "politics") delta = delta / 2; // centered axis, span = 2
    if (delta > 1) delta = 1;
    sumSq += w * delta * delta;
  }
  if (sumW <= 0) return 0;
  // After dividing by sumW, the value is in [0, 1]; its square root is too.
  return clamp01(Math.sqrt(sumSq / sumW));
}

/**
 * Convenience: returns 1 - ideologyDistance, the value the matching score
 * actually consumes ("ideological closeness").
 */
export function ideologyCloseness(
  a: Readonly<Pick<VibeProfile, "ideologies">> | undefined,
  b: Readonly<Pick<VibeProfile, "ideologies">> | undefined,
): number {
  return clamp01(1 - ideologyDistance(a, b));
}
