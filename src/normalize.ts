/**
 * Tiny pure helpers used across the engine. No side effects, no I/O.
 */

/** Clamp a number to [0, 1]. NaN becomes 0. */
export function clamp01(x: number): number {
  if (!Number.isFinite(x)) return 0;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x;
}

/** Map a signed value in [-1, 1] to [0, 1]. */
export function signedToUnit(x: number): number {
  if (!Number.isFinite(x)) return 0.5;
  return clamp01((x + 1) / 2);
}

/** Lowercase + trim a tag. Returns "" if input is not a non-empty string. */
export function normTag(s: string): string {
  if (typeof s !== "string") return "";
  return s.trim().toLowerCase();
}

/** Lowercase + trim a list of tags, removing empties and dedup'ing. */
export function normTagSet(xs: readonly string[]): Set<string> {
  const out = new Set<string>();
  for (const x of xs) {
    const t = normTag(x);
    if (t) out.add(t);
  }
  return out;
}

/**
 * Round to a fixed number of decimal places. Used at function boundaries so
 * snapshot tests don't drift on float noise.
 */
export function round(x: number, decimals = 4): number {
  const f = 10 ** decimals;
  return Math.round(x * f) / f;
}

/**
 * Given a Set of `excluded` keys, redistribute their cumulative weight evenly
 * across the keys in `included`, preserving relative ratios where weights
 * already sum to less than 1.
 *
 * Returns a new weights object whose values across `included` sum to 1
 * (within float epsilon).
 */
export function redistributeWeights<K extends string>(
  weights: Readonly<Record<K, number>>,
  excluded: ReadonlySet<K>,
): Record<K, number> {
  const out = {} as Record<K, number>;
  let kept = 0;
  let dropped = 0;
  for (const key of Object.keys(weights) as K[]) {
    const w = weights[key];
    if (excluded.has(key)) {
      out[key] = 0;
      dropped += w;
    } else {
      out[key] = w;
      kept += w;
    }
  }
  if (kept <= 0) return out;
  // Spread the dropped mass evenly across the kept keys, weighted by their
  // current share so the dominant signal stays dominant.
  for (const key of Object.keys(out) as K[]) {
    if (excluded.has(key)) continue;
    out[key] = (out[key] / kept) * (kept + dropped);
  }
  return out;
}
