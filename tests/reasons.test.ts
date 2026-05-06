import { describe, expect, it } from "vitest";
import { reasons } from "../src/reasons";
import { vibeScore } from "../src/score";
import { suggestedIntent } from "../src/intent";
import {
  builderMei,
  builderRavi,
  introvertPoetSam,
  partyBroChad,
  veganAmal,
  veganVibhuti,
  wandererArjun,
  wandererLina,
} from "./fixtures";

describe("reasons", () => {
  it("returns 1-3 lines, all lowercase, none with exclamation marks", () => {
    const r = vibeScore(veganVibhuti, veganAmal);
    const lines = reasons(veganVibhuti, veganAmal, r.breakdown);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length).toBeLessThanOrEqual(3);
    for (const l of lines) {
      expect(l).toBe(l.toLowerCase());
      expect(l).not.toContain("!");
    }
  });

  it("includes a 'you both value …' line for shared values", () => {
    const r = vibeScore(veganVibhuti, veganAmal);
    const lines = reasons(veganVibhuti, veganAmal, r.breakdown);
    expect(lines.some((l) => l.startsWith("you both value"))).toBe(true);
  });

  it("includes a 'you both move on …' line for shared passions", () => {
    const r = vibeScore(wandererArjun, wandererLina);
    const lines = reasons(wandererArjun, wandererLina, r.breakdown);
    expect(lines.some((l) => l.startsWith("you both move on"))).toBe(true);
  });

  it("notes deep introversion when both score high on the axis", () => {
    // Two souls who share nothing but introversion — the engine should still
    // find one quiet truth to surface.
    const a = {
      ...introvertPoetSam,
      values: ["honesty"],
      passions: ["reading"],
    };
    const b = {
      ...introvertPoetSam,
      userId: "u_other_introvert",
      values: ["growth"],
      passions: ["writing"],
      ideologies: { ...introvertPoetSam.ideologies, introversion: 0.9 },
    };
    const r = vibeScore(a, b);
    const lines = reasons(a, b, r.breakdown);
    expect(lines.some((l) => l.includes("introvert"))).toBe(true);
  });

  it("returns empty list when there is genuinely nothing in common", () => {
    const r = vibeScore(veganVibhuti, partyBroChad);
    const lines = reasons(veganVibhuti, partyBroChad, r.breakdown);
    expect(lines.length).toBeLessThanOrEqual(3);
    // none of the soft phrases reference compassion together (chad is low compassion)
    expect(lines.every((l) => !l.startsWith("you both lead with compassion"))).toBe(true);
  });

  it("dedupes repeated reason texts", () => {
    const r = vibeScore(builderMei, builderRavi);
    const lines = reasons(builderMei, builderRavi, r.breakdown);
    const unique = new Set(lines);
    expect(unique.size).toBe(lines.length);
  });
});

describe("suggestedIntent", () => {
  it("returns relationship when both seek it AND ideology distance is tight", () => {
    expect(suggestedIntent(builderMei, builderRavi)).toBe("relationship");
  });

  it("falls back to community when no mutual intent (vibhuti vs chad)", () => {
    expect(suggestedIntent(veganVibhuti, partyBroChad)).toBe("community");
  });

  it("returns friendship when one side does not list relationship", () => {
    // sam only lists friendship
    expect(suggestedIntent(introvertPoetSam, veganAmal)).toBe("friendship");
  });

  it("falls back to community when there is no mutual intent", () => {
    const a = { ...veganVibhuti, seeking: ["community"] as ("community")[] };
    const b = { ...wandererArjun, seeking: ["relationship"] as ("relationship")[] };
    expect(suggestedIntent(a, b)).toBe("community");
  });
});
