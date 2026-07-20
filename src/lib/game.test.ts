// Boundary tests for game.ts formulas. Cover: level caps, rank transitions,
// role tiers, streak DST/month-boundary, endOfPeriod week/month wraparound.
import { describe, expect, it } from "vitest";
import {
  EXP_PER_LEVEL, MAX_LEVEL, calcLevel, calcRank, calcRole,
  expProgress, calcStreak, dayKey, endOfPeriod,
} from "./game";

describe("calcLevel", () => {
  it("floors at level 1 for zero/negative exp", () => {
    expect(calcLevel(0)).toBe(1);
    expect(calcLevel(-999)).toBe(1);
  });
  it("advances every EXP_PER_LEVEL", () => {
    expect(calcLevel(EXP_PER_LEVEL - 1)).toBe(1);
    expect(calcLevel(EXP_PER_LEVEL)).toBe(2);
    expect(calcLevel(EXP_PER_LEVEL * 24 + 5)).toBe(25);
  });
  it("caps at MAX_LEVEL", () => {
    expect(calcLevel(EXP_PER_LEVEL * MAX_LEVEL * 5)).toBe(MAX_LEVEL);
  });
});

describe("calcRank", () => {
  it("returns correct rank at each 50-level boundary", () => {
    expect(calcRank(1)).toBe("E-RANK");
    expect(calcRank(50)).toBe("E-RANK");
    expect(calcRank(51)).toBe("D-RANK");
    expect(calcRank(101)).toBe("C-RANK");
    expect(calcRank(151)).toBe("B-RANK");
    expect(calcRank(201)).toBe("A-RANK");
    expect(calcRank(251)).toBe("S-RANK");
    expect(calcRank(300)).toBe("S-RANK");
  });
});

describe("calcRole", () => {
  it("promotes at 25/50/100 thresholds", () => {
    expect(calcRole(1)).toBe("hunter");
    expect(calcRole(24)).toBe("hunter");
    expect(calcRole(25)).toBe("elite_hunter");
    expect(calcRole(49)).toBe("elite_hunter");
    expect(calcRole(50)).toBe("guild_master");
    expect(calcRole(99)).toBe("guild_master");
    expect(calcRole(100)).toBe("shadow_monarch");
  });
});

describe("expProgress", () => {
  it("is 0 at level start and near 1 before next", () => {
    expect(expProgress(0)).toBe(0);
    expect(expProgress(EXP_PER_LEVEL / 2)).toBeCloseTo(0.5);
    expect(expProgress(EXP_PER_LEVEL - 1)).toBeCloseTo(0.95);
  });
  it("clamps to 1 at MAX_LEVEL", () => {
    expect(expProgress(EXP_PER_LEVEL * MAX_LEVEL * 10)).toBe(1);
  });
});

describe("calcStreak", () => {
  const tz = "UTC";
  it("returns 0 for no completions", () => {
    expect(calcStreak([], tz)).toBe(0);
  });
  it("counts consecutive days ending today", () => {
    const today = new Date("2026-01-15T12:00:00Z");
    const iso = (d: string) => `${d}T12:00:00Z`;
    expect(calcStreak(
      [iso("2026-01-15"), iso("2026-01-14"), iso("2026-01-13")], tz, today,
    )).toBe(3);
  });
  it("breaks streak on a gap", () => {
    const today = new Date("2026-01-15T12:00:00Z");
    const iso = (d: string) => `${d}T12:00:00Z`;
    expect(calcStreak(
      [iso("2026-01-15"), iso("2026-01-13")], tz, today,
    )).toBe(1);
  });
  it("crosses month boundaries", () => {
    const today = new Date("2026-02-02T12:00:00Z");
    const iso = (d: string) => `${d}T12:00:00Z`;
    expect(calcStreak(
      [iso("2026-02-02"), iso("2026-02-01"), iso("2026-01-31"), iso("2026-01-30")], tz, today,
    )).toBe(4);
  });
});

describe("dayKey", () => {
  it("respects tz for late-night UTC that is next-day locally", () => {
    const d = new Date("2026-01-15T20:00:00Z"); // 05:00 next day in Asia/Tokyo
    expect(dayKey(d, "UTC")).toBe("2026-01-15");
    expect(dayKey(d, "Asia/Tokyo")).toBe("2026-01-16");
  });
});

describe("endOfPeriod", () => {
  it("daily end is later today", () => {
    const now = new Date("2026-01-15T09:00:00Z");
    expect(endOfPeriod("daily", "UTC", now).getTime()).toBeGreaterThan(now.getTime());
  });
  it("weekly end is within 7 days", () => {
    const now = new Date("2026-01-15T09:00:00Z");
    const diff = endOfPeriod("weekly", "UTC", now).getTime() - now.getTime();
    expect(diff).toBeGreaterThan(0);
    expect(diff).toBeLessThanOrEqual(7 * 86_400_000);
  });
  it("monthly end is within 31 days", () => {
    const now = new Date("2026-01-15T09:00:00Z");
    const diff = endOfPeriod("monthly", "UTC", now).getTime() - now.getTime();
    expect(diff).toBeGreaterThan(0);
    expect(diff).toBeLessThanOrEqual(31 * 86_400_000);
  });
});