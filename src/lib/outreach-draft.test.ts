import { describe, expect, it } from "vitest";
import { draftFollowUpEmail, draftThankYouEmail } from "./outreach-draft";

const input = {
  applicantName: "Baljinder Singh Rai",
  title: "Senior Full-Stack Engineer",
  company: "Monzo",
  contactName: "Priya Sharma",
};

describe("outreach drafts", () => {
  it("addresses the linked contact in a follow-up", () => {
    const draft = draftFollowUpEmail(input);
    expect(draft).toContain("Hi Priya,");
    expect(draft).toContain("Senior Full-Stack Engineer");
    expect(draft).toContain("Monzo");
    expect(draft).toContain("Baljinder Singh Rai");
  });

  it("writes a thank-you without inventing interview details", () => {
    const draft = draftThankYouEmail({ ...input, contactName: null });
    expect(draft).toContain("Hello,");
    expect(draft).toContain("Thank you for speaking with me");
    expect(draft).not.toContain("STAR");
  });
});
