import { describe, expect, it } from "vitest";
import { vibeScore } from "../src/score";
import {
  builderMei,
  builderRavi,
  introvertPoetSam,
  minimalNoEmbedding,
  partyBroChad,
  veganAmal,
  veganVibhuti,
  wandererArjun,
  wandererLina,
} from "./fixtures";

describe("vibeScore", () => {
  it("identical profiles score 1.0", () => {
    const result = vibeScore(veganVibhuti, veganVibhuti);
    expect(result.score).toBeCloseTo(1, 4);
    expect(result.breakdown.embeddingUsed).toBe(true);
    expect(result.breakdown.weights.embedding).toBeCloseTo(0.4, 4);
  });

  it("opposite profiles score < 0.3", () => {
    const result = vibeScore(veganVibhuti, partyBroChad);
    expect(result.score).toBeLessThan(0.3);
  });

  it("kindred souls vibe strongly: vegan-vibhuti ~ vegan-amal", () => {
    const r = vibeScore(veganVibhuti, veganAmal);
    expect(r.score).toBeGreaterThan(0.8);
  });

  it("wanderers vibe with wanderers", () => {
    const r = vibeScore(wandererArjun, wandererLina);
    expect(r.score).toBeGreaterThan(0.8);
  });

  it("builders vibe with builders", () => {
    const r = vibeScore(builderMei, builderRavi);
    expect(r.score).toBeGreaterThan(0.85);
  });

  it("kindred-souls beat cross-tribe: vibhuti-amal > vibhuti-mei", () => {
    const close = vibeScore(veganVibhuti, veganAmal).score;
    const far = vibeScore(veganVibhuti, builderMei).score;
    expect(close).toBeGreaterThan(far);
  });

  it("score is symmetric", () => {
    const a = vibeScore(wandererArjun, wandererLina).score;
    const b = vibeScore(wandererLina, wandererArjun).score;
    expect(a).toBeCloseTo(b, 4);
  });

  it("score stays within [0, 1]", () => {
    const r = vibeScore(introvertPoetSam, partyBroChad);
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(1);
  });

  it("redistributes weight when embedding missing on either side", () => {
    const r = vibeScore(veganVibhuti, minimalNoEmbedding);
    expect(r.breakdown.embeddingUsed).toBe(false);
    expect(r.breakdown.weights.embedding).toBe(0);
    const sumOther =
      r.breakdown.weights.ideology +
      r.breakdown.weights.values +
      r.breakdown.weights.passions +
      r.breakdown.weights.intent;
    expect(sumOther).toBeCloseTo(1, 4);
  });

  it("default weights sum to 1 when embedding is used", () => {
    const r = vibeScore(builderMei, builderRavi);
    const sum =
      r.breakdown.weights.embedding +
      r.breakdown.weights.ideology +
      r.breakdown.weights.values +
      r.breakdown.weights.passions +
      r.breakdown.weights.intent;
    expect(sum).toBeCloseTo(1, 4);
  });

  it("two identical-runs are perfectly deterministic", () => {
    const r1 = vibeScore(veganVibhuti, wandererArjun);
    const r2 = vibeScore(veganVibhuti, wandererArjun);
    expect(r1).toEqual(r2);
  });
});
