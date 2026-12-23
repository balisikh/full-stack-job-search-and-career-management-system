import { describe, expect, it } from "vitest";
import {
  londonDateKey,
  londonHour,
  monthGridKeys,
  monthStartFromParam,
  startOfLondonDay,
  startOfLondonMonth,
} from "./london";

describe("london calendar days", () => {
  it("starts winter days at midnight UTC", () => {
    const start = startOfLondonDay("2026-01-15");
    expect(londonDateKey(start)).toBe("2026-01-15");
    expect(londonHour(start)).toBe(0);
    expect(start.toISOString()).toBe("2026-01-15T00:00:00.000Z");
  });

  it("starts summer days at 23:00 UTC the day before", () => {
    const start = startOfLondonDay("2026-07-15");
    expect(londonDateKey(start)).toBe("2026-07-15");
    expect(londonHour(start)).toBe(0);
    expect(start.toISOString()).toBe("2026-07-14T23:00:00.000Z");
  });
});

describe("london month calendar", () => {
  it("builds a Monday-start grid for December 2026", () => {
    expect(startOfLondonMonth(new Date("2026-12-23T12:00:00.000Z"))).toBe("2026-12-01");
    expect(monthStartFromParam("2026-12")).toBe("2026-12-01");
    const keys = monthGridKeys("2026-12-01");
    expect(keys[0]).toBe("2026-11-30");
    expect(keys.at(-1)).toBe("2027-01-03");
    expect(keys).toHaveLength(35);
  });
});
