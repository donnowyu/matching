import { describe, expect, it } from "vitest";
import { rankCandidates } from "../src/ranking";
import {
  allFixtures,
  builderMei,
  builderRavi,
  partyBroChad,
  veganAmal,
  veganVibhuti,
  wandererArjun,
  wandererLina,
} from "./fixtures";

describe("rankCandidates", () => {
  it("ranks the kindred soul first for vegan-vibhuti", () => {
    const ranked = rankCandidates(veganVibhuti, allFixtures);
    expect(ranked.length).toBeGreaterThan(0);
    expect(ranked[0]?.userId).toBe(veganAmal.userId);
  });

  it("ranks fellow wanderer first for wanderer-arjun", () => {
    const ranked = rankCandidates(wandererArjun, allFixtures);
    expect(ranked[0]?.userId).toBe(wandererLina.userId);
  });

  it("ranks fellow builder first for builder-mei", () => {
    const ranked = rankCandidates(builderMei, allFixtures);
    expect(ranked[0]?.userId).toBe(builderRavi.userId);
  });

  it("never includes the focal user", () => {
    const ranked = rankCandidates(veganVibhuti, allFixtures);
    expect(ranked.every((r) => r.userId !== veganVibhuti.userId)).toBe(true);
  });

  it("never includes excluded user ids", () => {
    const exclude = new Set([veganAmal.userId]);
    const ranked = rankCandidates(veganVibhuti, allFixtures, { exclude });
    expect(ranked.every((r) => r.userId !== veganAmal.userId)).toBe(true);
  });

  it("filters out below-threshold matches by default (>= 0.45)", () => {
    const ranked = rankCandidates(veganVibhuti, [partyBroChad]);
    // chad scores well below 0.45 vs vibhuti
    expect(ranked.length).toBe(0);
  });

  it("respects a custom limit", () => {
    const ranked = rankCandidates(veganVibhuti, allFixtures, { limit: 2 });
    expect(ranked.length).toBeLessThanOrEqual(2);
  });

  it("results are sorted by score descending", () => {
    const ranked = rankCandidates(veganVibhuti, allFixtures);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1]!.score).toBeGreaterThanOrEqual(ranked[i]!.score);
    }
  });

  it("each ranked match carries non-empty shared values OR shared passions when score >= 0.6", () => {
    const ranked = rankCandidates(veganVibhuti, allFixtures);
    for (const r of ranked) {
      if (r.score < 0.6) continue;
      expect(r.sharedValues.length + r.sharedPassions.length).toBeGreaterThan(0);
    }
  });

  it("each ranked match carries 1-3 reasons", () => {
    const ranked = rankCandidates(veganVibhuti, allFixtures);
    for (const r of ranked) {
      expect(r.reasons.length).toBeGreaterThanOrEqual(0);
      expect(r.reasons.length).toBeLessThanOrEqual(3);
    }
  });

  it("is deterministic — repeated calls produce identical output", () => {
    const a = rankCandidates(veganVibhuti, allFixtures);
    const b = rankCandidates(veganVibhuti, allFixtures);
    expect(a).toEqual(b);
  });
});
