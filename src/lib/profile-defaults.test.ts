import { describe, expect, it } from "vitest";
import { applyProfileDefaults } from "./profile-defaults";

describe("profile application defaults", () => {
  it("copies empty UK fields from the profile", () => {
    expect(
      applyProfileDefaults(
        {
          noticePeriod: null,
          sponsorship: null,
          rightToWork: null,
          commute: null,
        },
        {
          noticePeriod: "1 month",
          sponsorship: "NOT_REQUIRED",
          rightToWork: true,
          commute: "35 minutes from Manchester",
        },
      ),
    ).toEqual({
      noticePeriod: "1 month",
      sponsorship: "NOT_REQUIRED",
      rightToWork: true,
      commute: "35 minutes from Manchester",
    });
  });

  it("keeps values already set on the application", () => {
    expect(
      applyProfileDefaults(
        {
          noticePeriod: "2 weeks",
          sponsorship: "REQUIRED",
          rightToWork: false,
          commute: "Remote",
        },
        {
          noticePeriod: "1 month",
          sponsorship: "NOT_REQUIRED",
          rightToWork: true,
          commute: "35 minutes from Manchester",
        },
      ).noticePeriod,
    ).toBe("2 weeks");
  });
});
