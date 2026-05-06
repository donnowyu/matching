import { describe, expect, it } from "vitest";
import type { Ideologies } from "../src/types";
import {
  ideologyCloseness,
  ideologyDistance,
  ideologyDistanceFromMaps,
} from "../src/ideology-distance";

const flat = (v: number, politics = 0): Ideologies => ({
  spirituality: v,
  sustainability: v,
  family: v,
  career: v,
  adventure: v,
  creativity: v,
  politics,
  introversion: v,
  compassion: v,
  discipline: v,
});

describe("ideologyDistance", () => {
  it("distance is 0 for identical ideology vectors", () => {
    const a = flat(0.5);
    expect(ideologyDistance({ ideologies: a }, { ideologies: a })).toBe(0);
  });

  it("distance is 1 for max-opposite vectors with politics centered", () => {
    const a = flat(0, -1);
    const b = flat(1, 1);
    // every axis at max delta (1) except politics span normalized: |1-(-1)|/2 = 1
    expect(ideologyDistance({ ideologies: a }, { ideologies: b })).toBeCloseTo(1, 4);
  });

  it("ideologyCloseness = 1 - ideologyDistance", () => {
    const a = flat(0.5);
    const b = flat(0.7);
    const close = ideologyCloseness({ ideologies: a }, { ideologies: b });
    const dist = ideologyDistance({ ideologies: a }, { ideologies: b });
    expect(close + dist).toBeCloseTo(1, 6);
  });

  it("distance is symmetric", () => {
    const a = flat(0.3, -0.4);
    const b = flat(0.6, 0.5);
    const ab = ideologyDistance({ ideologies: a }, { ideologies: b });
    const ba = ideologyDistance({ ideologies: b }, { ideologies: a });
    expect(ab).toBeCloseTo(ba, 6);
  });

  it("politics axis contributes ≤ same magnitude as a unit axis", () => {
    // Two profiles identical except politics: -1 vs +1.
    const a = flat(0.5, -1);
    const b = flat(0.5, 1);
    // delta normalized by 2 → 1 → contributes the same as one full unit axis
    const distPolitics = ideologyDistanceFromMaps(a, b);
    // Two profiles identical except spirituality: 0 vs 1
    const c = { ...flat(0.5), spirituality: 0 };
    const d = { ...flat(0.5), spirituality: 1 };
    const distSpirit = ideologyDistanceFromMaps(c, d);
    expect(distPolitics).toBeCloseTo(distSpirit, 6);
  });

  it("returns sensible distance with partial maps (missing axes treated as midpoint)", () => {
    const a: Partial<Ideologies> = { spirituality: 0.9 };
    const b: Partial<Ideologies> = { spirituality: 0.1 };
    const d = ideologyDistanceFromMaps(a, b);
    expect(d).toBeGreaterThan(0);
    expect(d).toBeLessThan(0.5);
  });

  it("undefined inputs collapse to midpoint vectors and yield 0", () => {
    expect(ideologyDistance(undefined, undefined)).toBe(0);
  });
});
