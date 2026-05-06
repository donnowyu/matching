/**
 * Encode the ten ideology axes of a `VibeProfile` into a fixed-order numeric
 * vector. Used by `ideology-distance.ts` and by `community-cluster.ts` so
 * both work off a single canonical encoding.
 *
 * - Each axis lives in its native scale (0..1 for most, -1..1 for `politics`).
 * - The output order matches `IDEOLOGY_AXES`.
 * - Missing values become `null`-equivalents replaced with the axis midpoint
 *   (0.5 for unit axes, 0 for politics) so two profiles with sparse
 *   ideologies still produce a comparable vector.
 */

import type { Ideologies, VibeProfile } from "./types";
import { AXES } from "./constants";

/** Midpoint per axis. Politics is centered at 0, everything else at 0.5. */
function axisMidpoint(axis: keyof Ideologies): number {
  return axis === "politics" ? 0 : 0.5;
}

/** Clamp a raw ideology axis value to its allowed range. */
function clampAxis(axis: keyof Ideologies, x: number): number {
  if (!Number.isFinite(x)) return axisMidpoint(axis);
  if (axis === "politics") {
    if (x < -1) return -1;
    if (x > 1) return 1;
    return x;
  }
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

/**
 * Encode a partial `Ideologies` map into a vector in canonical axis order.
 * Missing axes fall back to the midpoint so distance math stays well-defined.
 */
export function encodeIdeologies(
  ideologies: Readonly<Partial<Ideologies>> | undefined,
): number[] {
  const out: number[] = [];
  for (const axis of AXES) {
    const raw = ideologies?.[axis];
    out.push(typeof raw === "number" ? clampAxis(axis, raw) : axisMidpoint(axis));
  }
  return out;
}

/** Convenience for the most common case. */
export function vibeVector(profile: Readonly<VibeProfile>): number[] {
  return encodeIdeologies(profile.ideologies);
}

/**
 * Per-axis absolute delta between two profiles, in the *native* scale of each
 * axis (so politics distance can be up to 2.0). Used by `reasons.ts` to find
 * the strongest agreements without re-deriving the encoding.
 */
export function axisDeltas(
  a: Readonly<Partial<Ideologies>> | undefined,
  b: Readonly<Partial<Ideologies>> | undefined,
): Record<keyof Ideologies, number> {
  const va = encodeIdeologies(a);
  const vb = encodeIdeologies(b);
  const out = {} as Record<keyof Ideologies, number>;
  for (let i = 0; i < AXES.length; i++) {
    const axis = AXES[i] as keyof Ideologies;
    const av = va[i] ?? axisMidpoint(axis);
    const bv = vb[i] ?? axisMidpoint(axis);
    out[axis] = Math.abs(av - bv);
  }
  return out;
}

/**
 * Per-axis *agreement* score in [0, 1] (1 = identical, 0 = maximally far).
 * Politics is normalized by 2 (its full -1..1 span), everything else by 1.
 */
export function axisAgreements(
  a: Readonly<Partial<Ideologies>> | undefined,
  b: Readonly<Partial<Ideologies>> | undefined,
): Record<keyof Ideologies, number> {
  const deltas = axisDeltas(a, b);
  const out = {} as Record<keyof Ideologies, number>;
  for (const axis of AXES) {
    const span = axis === "politics" ? 2 : 1;
    const d = deltas[axis] / span;
    out[axis] = 1 - (d > 1 ? 1 : d < 0 ? 0 : d);
  }
  return out;
}
