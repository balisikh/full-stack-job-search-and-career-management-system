import { describe, expect, it } from "vitest";
import { applicationCompleteness } from "./application-completeness";

describe("applicationCompleteness", () => {
  it("counts filled job, role, and UK fields", () => {
    const result = applicationCompleteness({
      jobUrl: "https://monzo.com/careers",
      location: "London",
      salaryNotes: "£80,000",
      workplace: "HYBRID",
      description: "Build Monzo features",
      contactsCount: 1,
      coverLetter: null,
      resumeVersionId: null,
      documentsCount: 0,
      noticePeriod: null,
      sponsorship: null,
      rightToWork: null,
      commute: null,
    });

    expect(result.done).toBe(6);
    expect(result.total).toBe(12);
    expect(result.items.find((item) => item.id === "contact")?.done).toBe(true);
    expect(result.items.find((item) => item.id === "coverLetter")?.done).toBe(false);
  });
});
