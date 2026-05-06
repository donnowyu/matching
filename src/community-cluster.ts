/**
 * `clusterCommunities` — propose 3–8 candidate communities (rooms) by
 * clustering a pool of vibe profiles on:
 *
 *   - their normalized values + passions tags (Jaccard distance), and
 *   - optionally, their embedding (cosine distance), when available on
 *     enough profiles.
 *
 * Algorithm: a small, deterministic k-means++-style routine with a fixed
 * pseudo-random seed (so identical inputs always yield identical clusters).
 * No `Math.random` is ever invoked.
 *
 * Output: a `ProposedCommunity` per cluster with a templated name (humans
 * are expected to rename), short description, top centroid tags, and the
 * member userIds.
 */

import type { Ideologies, VibeProfile } from "./types";
import { canCompareEmbeddings, cosine } from "./cosine";
import { jaccard } from "./overlap";
import { encodeIdeologies } from "./vibe-vector";
import { normTagSet, round } from "./normalize";

export interface ProposedCommunity {
  /** Auto-generated name like "the compassion room" — humans rename. */
  name: string;
  /** Short, lowercase, soft-tone description. */
  description: string;
  /** Top values across the cluster. */
  centroidValues: string[];
  /** Top passions across the cluster. */
  centroidPassions: string[];
  /** Mean ideology vector across the cluster. */
  centroidIdeology: Ideologies;
  /** userIds of members assigned to this cluster. */
  members: string[];
  /** Number of members. */
  size: number;
  /** Mean intra-cluster similarity in [0, 1]. */
  cohesion: number;
}

export interface ClusterCommunitiesOptions {
  /** Hard min/max cluster count. Defaults to [3, 8]. */
  minK?: number;
  maxK?: number;
  /** Max iterations per k-means run. Default 12. */
  maxIterations?: number;
  /** Drop clusters below this size. Default 2. */
  minClusterSize?: number;
  /** Deterministic seed used in centroid initialization. Default 1. */
  seed?: number;
}

// ----------------------------------------------------------------------------
// deterministic helpers
// ----------------------------------------------------------------------------

/** A small mulberry32 PRNG so we don't rely on Math.random. */
function makeRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pairwise similarity in [0, 1] between two profiles for clustering. */
function profileSimilarity(
  a: Readonly<VibeProfile>,
  b: Readonly<VibeProfile>,
): number {
  const valuesSim = jaccard(a.values, b.values);
  const passionsSim = jaccard(a.passions, b.passions);
  let embedSim = 0;
  let usedEmbed = 0;
  if (canCompareEmbeddings(a.embedding, b.embedding)) {
    embedSim = cosine(a.embedding ?? [], b.embedding ?? []);
    usedEmbed = 1;
  }
  // Weighted: tags carry the room ("rooms form around shared values"),
  // embedding sweetens it when present.
  const wValues = 0.5;
  const wPassions = 0.3;
  const wEmbed = 0.2;
  const denom = wValues + wPassions + wEmbed * usedEmbed;
  if (denom <= 0) return 0;
  return (
    (wValues * valuesSim + wPassions * passionsSim + wEmbed * usedEmbed * embedSim) /
    denom
  );
}

interface CentroidLike {
  values: Map<string, number>;
  passions: Map<string, number>;
  ideology: number[];
  embedding?: number[];
}

function profileToCentroid(p: Readonly<VibeProfile>): CentroidLike {
  const v = new Map<string, number>();
  for (const t of normTagSet(p.values)) v.set(t, 1);
  const passions = new Map<string, number>();
  for (const t of normTagSet(p.passions)) passions.set(t, 1);
  const out: CentroidLike = {
    values: v,
    passions,
    ideology: encodeIdeologies(p.ideologies),
  };
  if (p.embedding && p.embedding.length > 0) out.embedding = [...p.embedding];
  return out;
}

function centroidSimilarity(
  centroid: CentroidLike,
  profile: Readonly<VibeProfile>,
): number {
  // Compare profile tags against the centroid's *threshold-passing* tags.
  const cValuesTags: string[] = [];
  for (const [k, v] of centroid.values) if (v >= 0.25) cValuesTags.push(k);
  const cPassionsTags: string[] = [];
  for (const [k, v] of centroid.passions) if (v >= 0.25) cPassionsTags.push(k);

  const valuesSim = jaccard(profile.values, cValuesTags);
  const passionsSim = jaccard(profile.passions, cPassionsTags);
  let embedSim = 0;
  let usedEmbed = 0;
  if (
    centroid.embedding &&
    profile.embedding &&
    canCompareEmbeddings(centroid.embedding, profile.embedding)
  ) {
    embedSim = cosine(centroid.embedding, profile.embedding);
    usedEmbed = 1;
  }
  const wValues = 0.5;
  const wPassions = 0.3;
  const wEmbed = 0.2;
  const denom = wValues + wPassions + wEmbed * usedEmbed;
  if (denom <= 0) return 0;
  return (
    (wValues * valuesSim + wPassions * passionsSim + wEmbed * usedEmbed * embedSim) /
    denom
  );
}

function meanCentroid(members: readonly Readonly<VibeProfile>[]): CentroidLike {
  const vCounts = new Map<string, number>();
  const pCounts = new Map<string, number>();
  let ideoAccum: number[] | null = null;
  let embedAccum: number[] | null = null;
  let embedCount = 0;
  for (const m of members) {
    for (const t of normTagSet(m.values)) {
      vCounts.set(t, (vCounts.get(t) ?? 0) + 1);
    }
    for (const t of normTagSet(m.passions)) {
      pCounts.set(t, (pCounts.get(t) ?? 0) + 1);
    }
    const ideoVec = encodeIdeologies(m.ideologies);
    if (!ideoAccum) ideoAccum = new Array(ideoVec.length).fill(0);
    for (let i = 0; i < ideoVec.length; i++) {
      ideoAccum[i] = (ideoAccum[i] ?? 0) + (ideoVec[i] ?? 0);
    }
    if (m.embedding && m.embedding.length > 0) {
      if (!embedAccum) embedAccum = new Array(m.embedding.length).fill(0);
      if (embedAccum.length === m.embedding.length) {
        for (let i = 0; i < m.embedding.length; i++) {
          embedAccum[i] = (embedAccum[i] ?? 0) + (m.embedding[i] ?? 0);
        }
        embedCount++;
      }
    }
  }
  const n = Math.max(members.length, 1);
  const valuesNorm = new Map<string, number>();
  for (const [k, c] of vCounts) valuesNorm.set(k, c / n);
  const passionsNorm = new Map<string, number>();
  for (const [k, c] of pCounts) passionsNorm.set(k, c / n);
  const ideologyMean = (ideoAccum ?? new Array(10).fill(0)).map((v) => v / n);
  const out: CentroidLike = {
    values: valuesNorm,
    passions: passionsNorm,
    ideology: ideologyMean,
  };
  if (embedAccum && embedCount > 0) {
    out.embedding = embedAccum.map((v) => v / embedCount);
  }
  return out;
}

function decodeIdeologyMean(vec: readonly number[]): Ideologies {
  // axis order matches IDEOLOGY_AXES, see vibe-vector.ts
  const at = (i: number, fallback: number) => vec[i] ?? fallback;
  return {
    spirituality: at(0, 0.5),
    sustainability: at(1, 0.5),
    family: at(2, 0.5),
    career: at(3, 0.5),
    adventure: at(4, 0.5),
    creativity: at(5, 0.5),
    politics: at(6, 0),
    introversion: at(7, 0.5),
    compassion: at(8, 0.5),
    discipline: at(9, 0.5),
  };
}

function topTags(map: Map<string, number>, threshold = 0.4, max = 5): string[] {
  const items: { tag: string; score: number }[] = [];
  for (const [k, v] of map) if (v >= threshold) items.push({ tag: k, score: v });
  items.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0;
  });
  return items.slice(0, max).map((x) => x.tag);
}

/** Pick k seeds via a deterministic k-means++ over a pseudo-random sequence. */
function pickSeeds(
  profiles: readonly Readonly<VibeProfile>[],
  k: number,
  rng: () => number,
): Readonly<VibeProfile>[] {
  const chosen: Readonly<VibeProfile>[] = [];
  if (profiles.length === 0 || k <= 0) return chosen;
  const firstIdx = Math.floor(rng() * profiles.length);
  const first = profiles[firstIdx] ?? profiles[0];
  if (!first) return chosen;
  chosen.push(first);
  while (chosen.length < k && chosen.length < profiles.length) {
    const dists: number[] = profiles.map((p) => {
      let maxSim = 0;
      for (const c of chosen) {
        const s = profileSimilarity(p, c);
        if (s > maxSim) maxSim = s;
      }
      // distance = 1 - similarity; square for k-means++ flavor
      const d = 1 - maxSim;
      return d * d;
    });
    const total = dists.reduce((a, b) => a + b, 0);
    if (total <= 0) {
      // All remaining identical — just append the next not-yet-chosen.
      const next = profiles.find((p) => !chosen.includes(p));
      if (!next) break;
      chosen.push(next);
      continue;
    }
    let r = rng() * total;
    let pickedIdx = 0;
    for (let i = 0; i < dists.length; i++) {
      r -= dists[i] ?? 0;
      if (r <= 0) {
        pickedIdx = i;
        break;
      }
    }
    const pick = profiles[pickedIdx];
    if (pick && !chosen.includes(pick)) chosen.push(pick);
    else {
      const next = profiles.find((p) => !chosen.includes(p));
      if (!next) break;
      chosen.push(next);
    }
  }
  return chosen;
}

/**
 * Cluster a pool of profiles into 3–8 proposed communities.
 *
 * Returns clusters sorted by size desc; small clusters (< minClusterSize)
 * are dropped. If the input pool is too small to form `minK` clusters,
 * the function returns at most `floor(profiles.length / minClusterSize)`
 * clusters.
 */
export function clusterCommunities(
  profiles: readonly Readonly<VibeProfile>[],
  options?: ClusterCommunitiesOptions,
): ProposedCommunity[] {
  const minK = Math.max(1, options?.minK ?? 3);
  const maxK = Math.max(minK, options?.maxK ?? 8);
  const maxIterations = options?.maxIterations ?? 12;
  const minClusterSize = Math.max(1, options?.minClusterSize ?? 2);
  const seed = options?.seed ?? 1;

  if (profiles.length === 0) return [];

  // Determine a feasible k.
  const feasibleMaxK = Math.min(maxK, Math.max(1, Math.floor(profiles.length / minClusterSize)));
  const k = Math.max(1, Math.min(feasibleMaxK, Math.max(minK, Math.min(maxK, Math.floor(Math.sqrt(profiles.length))))));
  const effectiveK = Math.max(1, Math.min(k, profiles.length));

  const rng = makeRng(seed);
  const seeds = pickSeeds(profiles, effectiveK, rng);
  if (seeds.length === 0) return [];

  let centroids: CentroidLike[] = seeds.map(profileToCentroid);
  let assignments: number[] = new Array(profiles.length).fill(0);

  for (let iter = 0; iter < maxIterations; iter++) {
    let changed = false;
    // Assign step
    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      if (!p) continue;
      let bestC = 0;
      let bestSim = -1;
      for (let c = 0; c < centroids.length; c++) {
        const cen = centroids[c];
        if (!cen) continue;
        const sim = centroidSimilarity(cen, p);
        if (sim > bestSim) {
          bestSim = sim;
          bestC = c;
        }
      }
      if (assignments[i] !== bestC) {
        assignments[i] = bestC;
        changed = true;
      }
    }
    // Update step
    const groups: Readonly<VibeProfile>[][] = centroids.map(() => []);
    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      const a = assignments[i];
      if (!p) continue;
      const bucket = groups[a ?? 0];
      if (bucket) bucket.push(p);
    }
    centroids = groups.map((g, idx) => {
      if (g.length === 0) {
        const fallback = centroids[idx];
        return fallback ?? meanCentroid(profiles);
      }
      return meanCentroid(g);
    });
    if (!changed) break;
  }

  // Build proposed communities.
  const groups: Readonly<VibeProfile>[][] = centroids.map(() => []);
  for (let i = 0; i < profiles.length; i++) {
    const p = profiles[i];
    const a = assignments[i] ?? 0;
    const bucket = groups[a];
    if (!p || !bucket) continue;
    bucket.push(p);
  }

  const proposals: ProposedCommunity[] = groups
    .map((members, idx) => {
      const cen = centroids[idx];
      if (!cen || members.length === 0) return null;
      const valuesTop = topTags(cen.values, 0.4, 5);
      const passionsTop = topTags(cen.passions, 0.4, 5);
      const ideology = decodeIdeologyMean(cen.ideology);
      // Cohesion = mean pairwise similarity inside the cluster (or 1 if size=1).
      let cohesion = 1;
      if (members.length > 1) {
        let sum = 0;
        let count = 0;
        for (let i = 0; i < members.length; i++) {
          for (let j = i + 1; j < members.length; j++) {
            const a = members[i];
            const b = members[j];
            if (!a || !b) continue;
            sum += profileSimilarity(a, b);
            count++;
          }
        }
        cohesion = count > 0 ? sum / count : 1;
      }
      const top =
        valuesTop[0] ??
        passionsTop[0] ??
        "soulmate";
      const name = `the ${top} room`;
      const description =
        valuesTop.length > 0
          ? `souls who hold ${valuesTop.slice(0, 2).join(" and ")} close.`
          : passionsTop.length > 0
          ? `souls who move on ${passionsTop.slice(0, 2).join(" and ")}.`
          : "a quiet room of kindred souls.";
      const community: ProposedCommunity = {
        name,
        description,
        centroidValues: valuesTop,
        centroidPassions: passionsTop,
        centroidIdeology: ideology,
        members: members.map((m) => m.userId).sort(),
        size: members.length,
        cohesion: round(cohesion),
      };
      return community;
    })
    .filter((x): x is ProposedCommunity => x !== null && x.size >= minClusterSize)
    // Stable sort: size desc, name asc.
    .sort((a, b) => {
      if (b.size !== a.size) return b.size - a.size;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });

  return proposals;
}
