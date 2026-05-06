import { describe, expect, it } from "vitest";
import { canCompareEmbeddings, cosine, cosineRaw } from "../src/cosine";

describe("cosine", () => {
  it("identical vectors return 1.0 (raw) and 1.0 (mapped)", () => {
    const v = [0.1, 0.2, 0.3, 0.4];
    expect(cosineRaw(v, v)).toBeCloseTo(1, 6);
    expect(cosine(v, v)).toBeCloseTo(1, 6);
  });

  it("orthogonal vectors return 0 (raw) and 0.5 (mapped)", () => {
    expect(cosineRaw([1, 0], [0, 1])).toBeCloseTo(0, 6);
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0.5, 6);
  });

  it("opposite vectors return -1 (raw) and 0 (mapped)", () => {
    expect(cosineRaw([1, 1], [-1, -1])).toBeCloseTo(-1, 6);
    expect(cosine([1, 1], [-1, -1])).toBeCloseTo(0, 6);
  });

  it("returns 0 for zero-length, mismatched, or empty vectors", () => {
    expect(cosineRaw([], [])).toBe(0);
    expect(cosineRaw([1, 2], [1, 2, 3])).toBe(0);
    expect(cosineRaw([0, 0, 0], [1, 2, 3])).toBe(0);
  });

  it("clamps values within [-1, 1] under float drift", () => {
    const v = [0.123456789, 0.987654321, -0.5];
    const r = cosineRaw(v, v);
    expect(r).toBeLessThanOrEqual(1);
    expect(r).toBeGreaterThanOrEqual(-1);
  });

  it("canCompareEmbeddings rejects undefined, mismatched, empty inputs", () => {
    expect(canCompareEmbeddings(undefined, [1])).toBe(false);
    expect(canCompareEmbeddings([1], undefined)).toBe(false);
    expect(canCompareEmbeddings([], [])).toBe(false);
    expect(canCompareEmbeddings([1, 2], [1, 2, 3])).toBe(false);
    expect(canCompareEmbeddings([1, 2, 3], [4, 5, 6])).toBe(true);
  });
});
