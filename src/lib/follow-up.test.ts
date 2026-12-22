import { describe, expect, it } from "vitest";
import { londonDateKey, londonHour } from "./london";
import { followUpAfterApplying } from "./follow-up";

describe("followUpAfterApplying", () => {
  it("sets the follow-up for 10:00 London seven days later", () => {
    const now = new Date("2026-12-22T20:00:00.000Z");
    const followUp = followUpAfterApplying(now);
    expect(londonDateKey(followUp)).toBe("2026-12-29");
    expect(londonHour(followUp)).toBe(10);
  });
});
