import { describe, expect, it } from "vitest";
import { clusterCommunities } from "../src/community-cluster";
import { scoreCommunityFit } from "../src/community-fit";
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

describe("clusterCommunities", () => {
  it("returns at least one cluster for a meaningful pool", () => {
    const out = clusterCommunities(allFixtures);
    expect(out.length).toBeGreaterThan(0);
  });

  it("kindred souls land in the same cluster (vibhuti + amal)", () => {
    const out = clusterCommunities(allFixtures, { minClusterSize: 1, maxK: 6 });
    const home = out.find((c) => c.members.includes(veganVibhuti.userId));
    expect(home).toBeDefined();
    expect(home!.members).toContain(veganAmal.userId);
  });

  it("wanderers land together", () => {
    const out = clusterCommunities(allFixtures, { minClusterSize: 1, maxK: 6 });
    const home = out.find((c) => c.members.includes(wandererArjun.userId));
    expect(home).toBeDefined();
    expect(home!.members).toContain(wandererLina.userId);
  });

  it("builders land together", () => {
    const out = clusterCommunities(allFixtures, { minClusterSize: 1, maxK: 6 });
    const home = out.find((c) => c.members.includes(builderMei.userId));
    expect(home).toBeDefined();
    expect(home!.members).toContain(builderRavi.userId);
  });

  it("each cluster has a templated name starting with 'the '", () => {
    const out = clusterCommunities(allFixtures, { minClusterSize: 1 });
    for (const c of out) {
      expect(c.name.startsWith("the ")).toBe(true);
    }
  });

  it("is deterministic with the same seed", () => {
    const a = clusterCommunities(allFixtures, { seed: 42 });
    const b = clusterCommunities(allFixtures, { seed: 42 });
    expect(a).toEqual(b);
  });

  it("returns empty array for empty input", () => {
    expect(clusterCommunities([])).toEqual([]);
  });

  it("respects minClusterSize", () => {
    const out = clusterCommunities(allFixtures, { minClusterSize: 2 });
    for (const c of out) expect(c.size).toBeGreaterThanOrEqual(2);
  });
});

describe("scoreCommunityFit", () => {
  it("a soul fits its own clustered community well", () => {
    const out = clusterCommunities(allFixtures, { minClusterSize: 1, maxK: 6 });
    const home = out.find((c) => c.members.includes(veganVibhuti.userId))!;
    const fit = scoreCommunityFit(veganVibhuti, {
      centroidValues: home.centroidValues,
      centroidPassions: home.centroidPassions,
      centroidIdeology: home.centroidIdeology,
    });
    expect(fit.fit).toBeGreaterThan(0.45);
  });

  it("an off-tribe soul fits a community poorly", () => {
    const out = clusterCommunities(allFixtures, { minClusterSize: 1, maxK: 6 });
    const veganHome = out.find((c) => c.members.includes(veganVibhuti.userId))!;
    const fit = scoreCommunityFit(partyBroChad, {
      centroidValues: veganHome.centroidValues,
      centroidPassions: veganHome.centroidPassions,
      centroidIdeology: veganHome.centroidIdeology,
    });
    expect(fit.fit).toBeLessThan(0.4);
  });

  it("returns 0 when the community has no centroids at all", () => {
    const fit = scoreCommunityFit(veganVibhuti, {
      centroidValues: [],
      centroidPassions: [],
    });
    expect(fit.fit).toBe(0);
  });

  it("redistributes weight when only centroidValues is present", () => {
    const fit = scoreCommunityFit(veganVibhuti, {
      centroidValues: ["compassion", "stewardship"],
      centroidPassions: [],
    });
    expect(fit.breakdown.weights.values).toBeCloseTo(1, 4);
    expect(fit.breakdown.weights.passions).toBe(0);
    expect(fit.breakdown.weights.ideology).toBe(0);
    expect(fit.fit).toBeGreaterThan(0);
  });
});
