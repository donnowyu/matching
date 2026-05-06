# @byvibration/matching

> The vibe matching engine that powers [byvibration.com](https://byvibration.com).
> Pure functional. Deterministic. Text-only — no face signal anywhere.

This is the algorithm that decides which souls vibe with each other on
[Soulmate](https://byvibration.com). It is open and auditable on purpose: a
connection app's matching algorithm is one of the highest-trust pieces of code
on the internet, and the only honest way to ship one is to let people read it.

## Install

```bash
pnpm add @byvibration/matching
# or
npm install @byvibration/matching
```

## What's in the box

```ts
import {
  vibeScore,
  rankCandidates,
  reasons,
  suggestedIntent,
  scoreCommunityFit,
  clusterCommunities,
  cosine,
  ideologyDistance,
  jaccard,
  intentOverlap,
} from "@byvibration/matching";
```

Build a `VibeProfile` for each soul (see `src/types.ts` for the shape) and
score any pair:

```ts
const result = vibeScore(profileA, profileB);
// → { score: 0.86, breakdown: { embedding, ideology, values, passions, intent, ... } }
```

Or rank a focal soul against many candidates and get top-N matches with
human-readable reasons:

```ts
const top = rankCandidates(focal, candidates, { limit: 5, minScore: 0.45 });
// → [{ candidate, score, reasons: ["you both value compassion and stewardship", ...] }, ...]
```

## How it works

The score is a weighted combination of five signals:

```
vibeScore = 0.40 · cosine(embeddingA, embeddingB)
          + 0.20 · (1 − ideologyDistance(a, b))
          + 0.15 · jaccard(valuesA, valuesB)
          + 0.15 · jaccard(passionsA, passionsB)
          + 0.10 · intentOverlap(seekingA, seekingB)
```

When an embedding is missing on either side, its 0.40 weight is
proportionally redistributed across the other four signals — so the engine
degrades gracefully rather than refusing to match.

`ideologyDistance` is weighted Euclidean across 10 axes, with politics
centered at 0 and normalized to a 0..1 distance.

`reasons` produces 1–3 short, lowercase, soft-toned strings drawn from the
strongest factors — never sycophantic, always specific.

`clusterCommunities` runs a deterministic k-means++ over a set of profiles
to propose 3–8 candidate rooms, seeded with `mulberry32` (no `Math.random`
anywhere — every run with the same input produces the same output).

## Determinism

Every function in this package is **pure**:

- No `Math.random` (deterministic PRNG inside cluster code).
- No I/O. No `fetch`, no `fs`, no `process.env`.
- All inputs treated as readonly. Numeric outputs clamped to `[0, 1]` and
  rounded to 4 decimals at function boundaries for snapshot stability.

This is why we can put the source on display: there is no place for the
algorithm to behave differently in production than in your tests.

## Tests

63+ tests in `tests/`. Run with:

```bash
pnpm install
pnpm test
```

Includes named-fixture pairs (`vegan-vibhuti` ↔ `vegan-amal`,
`wanderer-arjun` ↔ `wanderer-lina`, etc.) so you can see the engine produce
the expected ranking on real-feeling data without any mock magic.

## What this is *not*

- Not a face-attractiveness model. Faces are never an input.
- Not a learned matchmaker. There is no training loop. The weights are
  hand-set and visible at the top of `src/score.ts`.
- Not a "vibe verifier" — this is the engine, not a checker for someone
  else's vibe.

## License

MIT. If you build something with it, we'd love to see what you make. The
quietest version of the world is one with more good connection-software in
it.

## Origin

Built for the [Soulmate](https://byvibration.com) connection app. The full
product is a different thing — Supabase backend, Next.js web, Expo mobile,
edge functions for embedding generation and AI icebreakers — but the
matching engine itself lives here, alone, so anyone can read it.

Read the [manifesto](https://byvibration.com/manifesto) for the why.
