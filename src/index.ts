/**
 * @soulmate/core — the pure-functional matching engine.
 *
 * Connects souls by vibration, not by looks. Every export here is a pure
 * function: no I/O, no env reads, no Math.random. DB writes live in
 * `@soulmate/api`; the LLM-powered icebreaker lives in a Supabase edge
 * function. This package is the brain — the rest is wiring.
 */

// constants + small primitives
export {
  WEIGHTS,
  IDEOLOGY_WEIGHTS,
  RANK_MIN_SCORE,
  RANK_DEFAULT_LIMIT,
  RELATIONSHIP_IDEOLOGY_GATE,
  AXES,
} from "./constants";
export {
  clamp01,
  signedToUnit,
  normTag,
  normTagSet,
  round,
  redistributeWeights,
} from "./normalize";

// vector encoding
export {
  encodeIdeologies,
  vibeVector,
  axisDeltas,
  axisAgreements,
} from "./vibe-vector";

// distance + overlap primitives
export { ideologyDistance, ideologyDistanceFromMaps, ideologyCloseness } from "./ideology-distance";
export { jaccard, sharedTags, intentOverlap } from "./overlap";
export { cosine, cosineRaw, canCompareEmbeddings } from "./cosine";

// scoring + ranking
export { vibeScore } from "./score";
export type { VibeScoreResult, VibeScoreBreakdown } from "./score";
export { reasons } from "./reasons";
export { suggestedIntent } from "./intent";
export { rankCandidates } from "./ranking";
export type { RankedMatch, RankCandidatesOptions } from "./ranking";

// communities
export { scoreCommunityFit } from "./community-fit";
export type { CommunityFitResult, CommunityFitBreakdown } from "./community-fit";
export { clusterCommunities } from "./community-cluster";
export type {
  ProposedCommunity,
  ClusterCommunitiesOptions,
} from "./community-cluster";

// icebreaker (deterministic + prompt builder)
export { icebreaker } from "./icebreaker";
export type { IcebreakerInput } from "./icebreaker";
export { buildIcebreakerPrompt } from "./prompts";
export type {
  BuildIcebreakerPromptInput,
  IcebreakerPrompt,
} from "./prompts";
