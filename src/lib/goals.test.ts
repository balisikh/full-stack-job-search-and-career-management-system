import { describe, expect, it } from "vitest";
import { goalIsCurrent, goalNeedsRenew } from "./goals";

describe("goal period helpers", () => {
  it("marks a goal as needing renew after its end date", () => {
    const now = new Date("2026-12-28T10:00:00.000Z");
    expect(goalNeedsRenew({ periodEnd: new Date("2026-12-27T23:59:59.999Z") }, now)).toBe(true);
    expect(goalNeedsRenew({ periodEnd: new Date("2026-12-28T23:59:59.999Z") }, now)).toBe(false);
  });

  it("treats a goal as current only inside its window", () => {
    const now = new Date("2026-12-23T12:00:00.000Z");
    expect(
      goalIsCurrent(
        {
          periodStart: new Date("2026-12-21T00:00:00.000Z"),
          periodEnd: new Date("2026-12-27T23:59:59.999Z"),
        },
        now,
      ),
    ).toBe(true);
  });
});
