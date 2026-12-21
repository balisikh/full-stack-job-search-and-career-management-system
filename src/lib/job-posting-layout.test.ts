import { describe, expect, it } from "vitest";
import { isFullJobPosting, parseJobPostingLayout } from "./job-posting-layout";
import { parseApplicationRoleDetails } from "./application-role";
import { parseJobPostingHeuristic } from "./parse-job-posting";

const SAMPLE_POSTING = `About the job
Location: London or UK Remote
Reporting to: Technical Lead, Example Services

About Example Co

Join Example Co while the team grows its customer platform.

Key Achievements

UK home cover provider with a growing engineering team.

The Role

As Junior Full Stack Developer for Example Co, you'll work across TypeScript, React and .NET.

Responsibilities:

Full-Stack Development: Build React and TypeScript features and Node.js APIs.
Learning: Pair program and take part in code reviews.

What we're looking for:

Full-Stack Expertise (1+ years): Hands-on experience with JavaScript/TypeScript.
Databases & Development Tools: Basic experience with SQL databases, Git and agile ways of working.

Perks of the job

Hybrid working and 25 days holiday plus bank holidays.

Equal Opportunity Employer

We give everyone the same opportunities.`;

describe("job posting layout", () => {
  it("keeps a full posting in its original About the job sections", () => {
    expect(isFullJobPosting(SAMPLE_POSTING)).toBe(true);
    const layout = parseJobPostingLayout(SAMPLE_POSTING);

    expect(layout.location).toBe("London or UK Remote");
    expect(layout.reportingTo).toBe("Technical Lead, Example Services");
    expect(layout.sections.map((section) => section.heading)).toEqual([
      "About the job",
      "About Example Co",
      "Key Achievements",
      "The Role",
      "Responsibilities",
      "What we're looking for",
      "Perks of the job",
      "Equal Opportunity Employer",
    ]);
  });

  it("extracts role details from a full posting without collapsing the text", () => {
    const parsed = parseJobPostingHeuristic(SAMPLE_POSTING);
    const details = parseApplicationRoleDetails(parsed.description);

    expect(parsed.title).toBe("Junior Full Stack Developer");
    expect(parsed.company).toBe("Example Co");
    expect(parsed.location).toBe("London or UK Remote");
    expect(parsed.workplace).toBe("HYBRID");
    expect(parsed.description).toContain("Key Achievements");
    expect(parsed.description).toContain("Perks of the job");
    expect(details.summary).toContain("Junior Full Stack Developer");
    expect(details.skills).toEqual(expect.arrayContaining(["TypeScript", "React", ".NET"]));
    expect(details.duties.some((item) => item.includes("Full-Stack Development"))).toBe(true);
  });
});
