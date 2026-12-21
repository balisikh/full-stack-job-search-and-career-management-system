import { describe, expect, it } from "vitest";
import { londonDateKey, londonHour, startOfLondonDay } from "./london";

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
