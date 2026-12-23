import { describe, expect, it } from "vitest";
import { REMINDER_SOURCE } from "./auto-reminders";

describe("auto reminders", () => {
  it("uses stable source kinds for interviews and deadlines", () => {
    expect(REMINDER_SOURCE.INTERVIEW).toBe("INTERVIEW");
    expect(REMINDER_SOURCE.OFFER_DEADLINE).toBe("OFFER_DEADLINE");
    expect(REMINDER_SOURCE.ASSESSMENT).toBe("ASSESSMENT");
  });
});
