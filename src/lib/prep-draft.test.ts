import { describe, expect, it } from "vitest";
import { draftPrepFromPosting } from "./prep-draft";

describe("draftPrepFromPosting", () => {
  it("uses the role summary, duties, and skills", () => {
    const draft = draftPrepFromPosting({
      title: "Senior Full-Stack Engineer",
      company: "Monzo",
      description: [
        "Build Monzo full-stack features across customer-facing web UI and backend services.",
        "Experience: 5+ years delivering full-stack web systems.",
        "Skills",
        "TypeScript",
        "React",
        "SQL",
        "Duties",
        "Design features that span React interfaces and backend services.",
        "Responsibilities",
        "Keep customer money and data secure.",
      ].join("\n"),
    });

    expect(draft.why).toContain("Monzo");
    expect(draft.why).toContain("customer-facing web UI");
    expect(draft["star-problem"]).toContain("React interfaces");
    expect(draft["star-conflict"]).toContain("customer money");
    expect(draft["star-impact"]).toContain("5+ years");
    expect(draft.questions).toContain("TypeScript");
  });

  it("still drafts prompts when the posting is empty", () => {
    const draft = draftPrepFromPosting({
      title: "Web Developer",
      company: "Example",
      description: null,
    });
    expect(draft.why).toContain("Web Developer");
    expect(draft.questions).toContain("90 days");
  });
});
