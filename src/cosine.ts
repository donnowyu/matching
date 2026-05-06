/**
 * Cosine similarity for embedding vectors.
 *
 * Maps the standard cosine output [-1, 1] to a unit-scaled similarity in
 * [0, 1] so it composes cleanly with the other Soulmate factors.
 */

import { clamp01 } from "./normalize";

/**
 * Returns true when both vectors are non-empty and the same length.
 * Used by the score function to decide whether to include the embedding term.
 */
export function canCompareEmbeddings(
  a: readonly number[] | undefined | null,
  b: readonly number[] | undefined | null,
): boolean {
  if (!a || !b) return false;
  if (a.length === 0 || b.length === 0) return false;
  if (a.length !== b.length) return false;
  return true;
}

/**
 * Raw cosine similarity in [-1, 1]. Returns 0 when either vector is zero or
 * the inputs aren't comparable — cosine is undefined for the zero vector and
 * the matching engine treats "undefined" as "no signal".
 */
export function cosineRaw(
  a: readonly number[],
  b: readonly number[],
): number {
  if (!canCompareEmbeddings(a, b)) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    const ai = a[i] ?? 0;
    const bi = b[i] ?? 0;
    dot += ai * bi;
    na += ai * ai;
    nb += bi * bi;
  }
  if (na === 0 || nb === 0) return 0;
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  if (denom === 0) return 0;
  const sim = dot / denom;
  // numerical drift can push us a hair past ±1
  if (sim > 1) return 1;
  if (sim < -1) return -1;
  return sim;
}

/**
 * Cosine similarity remapped to [0, 1]: `(raw + 1) / 2`. This is the value
 * the matching engine consumes.
 */
export function cosine(
  a: readonly number[],
  b: readonly number[],
): number {
  return clamp01((cosineRaw(a, b) + 1) / 2);
}
