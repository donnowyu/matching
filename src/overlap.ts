/**
 * Set-overlap metrics for tag-like signals (values, passions, intent).
 */

import { clamp01, normTagSet } from "./normalize";

/**
 * Standard Jaccard similarity on two tag sets.
 *
 * `|A ∩ B| / |A ∪ B|`, with case-folding + trimming applied to both sides.
 * If both sets are empty we return 0 — there is no positive signal of
 * overlap when there's nothing to overlap on.
 */
export function jaccard(
  a: readonly string[],
  b: readonly string[],
): number {
  const sa = normTagSet(a);
  const sb = normTagSet(b);
  if (sa.size === 0 && sb.size === 0) return 0;
  let intersect = 0;
  for (const t of sa) if (sb.has(t)) intersect++;
  const union = sa.size + sb.size - intersect;
  if (union <= 0) return 0;
  return clamp01(intersect / union);
}

/** Returns the sorted intersection of two tag sets, lowercased + trimmed. */
export function sharedTags(
  a: readonly string[],
  b: readonly string[],
): string[] {
  const sa = normTagSet(a);
  const sb = normTagSet(b);
  const out: string[] = [];
  for (const t of sa) if (sb.has(t)) out.push(t);
  return out.sort();
}

/**
 * Intent overlap, with the spec's empty-set rule baked in.
 *
 * Returns `|A ∩ B| / |A ∪ B|` when both sides have at least one intent;
 * returns 0 when either side has none (we don't reward unknown intent).
 */
export function intentOverlap(
  a: readonly string[],
  b: readonly string[],
): number {
  const sa = normTagSet(a);
  const sb = normTagSet(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let intersect = 0;
  for (const t of sa) if (sb.has(t)) intersect++;
  const union = sa.size + sb.size - intersect;
  if (union <= 0) return 0;
  return clamp01(intersect / union);
}
