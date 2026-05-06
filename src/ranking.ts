/**
 * `rankCandidates` — given a focal user and a pool of candidate profiles,
 * compute the vibe score against each, filter weak matches, and return the
 * top N with reasons + shared tags + suggested intent.
 *
 * Pure: no I/O, no shuffling. Stable ordering: ties break by the candidate's
 * `userId` ascending so the function is deterministic across runs.
 */

import type { ConnectionIntent, VibeProfile } from "./types";
import { RANK_DEFAULT_LIMIT, RANK_MIN_SCORE } from "./constants";
import { suggestedIntent } from "./intent";
import { sharedTags } from "./overlap";
import { reasons } from "./reasons";
import { vibeScore, type VibeScoreBreakdown } from "./score";

export interface RankedMatch {
  userId: string;
  /** [0, 1] vibe similarity. */
  score: number;
  /** 1–3 short, lowercase reasons. */
  reasons: string[];
  sharedValues: string[];
  sharedPassions: string[];
  suggestedIntent: ConnectionIntent;
  /** Full per-factor breakdown — useful for admin / debugging surfaces. */
  breakdown: VibeScoreBreakdown;
}

export interface RankCandidatesOptions {
  /** Hard upper bound on returned candidates. Default: 25. */
  limit?: number;
  /** Minimum score to include. Default: 0.45. */
  minScore?: number;
  /**
   * Optional set of userIds to exclude (e.g. already-connected, already
   * passed). Self-id is always excluded.
   */
  exclude?: ReadonlySet<string>;
  /**
   * If true, includes candidates *equal* to `minScore`. Default true.
   */
  inclusive?: boolean;
}

/**
 * Rank a pool of candidate vibe profiles against a focal profile.
 *
 * Pipeline:
 *   1. Drop self + excluded ids.
 *   2. Compute `vibeScore` against each remaining candidate.
 *   3. Filter scores below `minScore` (default 0.45).
 *   4. Sort by score desc, ties broken by userId asc.
 *   5. Slice to `limit` (default 25).
 *   6. Decorate each with reasons + shared tags + suggested intent.
 */
export function rankCandidates(
  focal: Readonly<VibeProfile>,
  candidates: readonly Readonly<VibeProfile>[],
  options?: RankCandidatesOptions,
): RankedMatch[] {
  const limit = options?.limit ?? RANK_DEFAULT_LIMIT;
  const minScore = options?.minScore ?? RANK_MIN_SCORE;
  const inclusive = options?.inclusive ?? true;
  const exclude = options?.exclude;

  type Scored = {
    candidate: Readonly<VibeProfile>;
    score: number;
    breakdown: VibeScoreBreakdown;
  };
  const scored: Scored[] = [];
  for (const c of candidates) {
    if (c.userId === focal.userId) continue;
    if (exclude && exclude.has(c.userId)) continue;
    const result = vibeScore(focal, c);
    const passes = inclusive ? result.score >= minScore : result.score > minScore;
    if (!passes) continue;
    scored.push({ candidate: c, score: result.score, breakdown: result.breakdown });
  }

  scored.sort((x, y) => {
    if (y.score !== x.score) return y.score - x.score;
    // Stable, deterministic tie-break.
    if (x.candidate.userId < y.candidate.userId) return -1;
    if (x.candidate.userId > y.candidate.userId) return 1;
    return 0;
  });

  const top = scored.slice(0, Math.max(0, limit));
  return top.map(({ candidate, score, breakdown }) => ({
    userId: candidate.userId,
    score,
    reasons: reasons(focal, candidate, breakdown),
    sharedValues: sharedTags(focal.values, candidate.values),
    sharedPassions: sharedTags(focal.passions, candidate.passions),
    suggestedIntent: suggestedIntent(focal, candidate),
    breakdown,
  }));
}
