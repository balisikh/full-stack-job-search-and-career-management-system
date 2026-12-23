import { describe, expect, it } from "vitest";
import { contactFollowUpBucket } from "./follow-up-view";

describe("contactFollowUpBucket", () => {
  const now = new Date("2026-12-23T22:00:00.000Z");

  it("groups follow-ups by London day", () => {
    expect(contactFollowUpBucket(null, now)).toBe("none");
    expect(contactFollowUpBucket(new Date("2026-12-19T10:00:00.000Z"), now)).toBe("overdue");
    expect(contactFollowUpBucket(new Date("2026-12-23T10:00:00.000Z"), now)).toBe("due");
    expect(contactFollowUpBucket(new Date("2026-12-24T10:00:00.000Z"), now)).toBe("later");
  });
});
