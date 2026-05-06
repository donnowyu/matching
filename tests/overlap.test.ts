import { describe, expect, it } from "vitest";
import { intentOverlap, jaccard, sharedTags } from "../src/overlap";

describe("overlap", () => {
  it("jaccard returns 1 for identical sets", () => {
    expect(jaccard(["a", "b"], ["a", "b"])).toBe(1);
  });

  it("jaccard returns 0 for disjoint sets", () => {
    expect(jaccard(["a"], ["b"])).toBe(0);
  });

  it("jaccard returns 0 for two empty sets (no positive signal)", () => {
    expect(jaccard([], [])).toBe(0);
  });

  it("jaccard is case-insensitive and trims whitespace", () => {
    expect(jaccard(["Honesty", "  GROWTH "], ["growth", "honesty"])).toBe(1);
  });

  it("jaccard handles partial overlap correctly", () => {
    // intersection 1, union 3 → 1/3
    expect(jaccard(["a", "b"], ["b", "c"])).toBeCloseTo(1 / 3, 6);
  });

  it("sharedTags returns the intersection lowercased and sorted", () => {
    expect(sharedTags(["B", "a", "C"], ["c", "A", "z"])).toEqual(["a", "c"]);
  });

  it("intentOverlap returns 0 if either side has no intents", () => {
    expect(intentOverlap([], ["friendship"])).toBe(0);
    expect(intentOverlap(["friendship"], [])).toBe(0);
  });

  it("intentOverlap matches jaccard when both sides have intents", () => {
    expect(intentOverlap(["friendship"], ["friendship", "community"])).toBeCloseTo(0.5, 6);
    expect(intentOverlap(["friendship", "relationship"], ["friendship", "relationship"])).toBe(1);
  });
});
