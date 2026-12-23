import { describe, expect, it } from "vitest";
import { assessmentBucket } from "./assessment-view";

describe("assessmentBucket", () => {
  const now = new Date("2026-12-23T22:00:00.000Z");

  it("groups deadlines by London day", () => {
    expect(assessmentBucket(null, now)).toBe("undated");
    expect(assessmentBucket(new Date("2026-12-20T19:35:00.000Z"), now)).toBe("overdue");
    expect(assessmentBucket(new Date("2026-12-23T09:00:00.000Z"), now)).toBe("upcoming");
    expect(assessmentBucket(new Date("2026-12-28T09:00:00.000Z"), now)).toBe("later");
  });
});
