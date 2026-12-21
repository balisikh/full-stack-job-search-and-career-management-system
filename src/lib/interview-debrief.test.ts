import { describe, expect, it } from "vitest";
import { interviewNeedsDebrief } from "./interview-debrief";

const now = new Date("2026-12-21T21:00:00.000Z");

describe("interview debrief", () => {
  it("asks for a debrief after the interview time when nothing was saved", () => {
    expect(
      interviewNeedsDebrief(
        {
          scheduledAt: new Date("2026-12-21T19:35:00.000Z"),
          debriefQuestions: null,
          debriefWentWell: null,
          debriefNextStep: null,
          debriefRating: null,
        },
        now,
      ),
    ).toBe(true);
  });

  it("keeps upcoming interviews out of the debrief list", () => {
    expect(
      interviewNeedsDebrief(
        {
          scheduledAt: new Date("2026-12-22T10:00:00.000Z"),
          debriefQuestions: null,
          debriefWentWell: null,
          debriefNextStep: null,
          debriefRating: null,
        },
        now,
      ),
    ).toBe(false);
  });

  it("hides an interview once a debrief answer is saved", () => {
    expect(
      interviewNeedsDebrief(
        {
          scheduledAt: new Date("2026-12-21T19:35:00.000Z"),
          debriefQuestions: "System design",
          debriefWentWell: null,
          debriefNextStep: null,
          debriefRating: null,
        },
        now,
      ),
    ).toBe(false);
  });
});
