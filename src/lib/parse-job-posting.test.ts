import { describe, expect, it } from "vitest";
import { parseJobPostingHeuristic } from "./parse-job-posting";

describe("parseJobPostingHeuristic", () => {
  it("parses title at company", () => {
    const result = parseJobPostingHeuristic(
      "Senior Engineer at Acme Corp\n\nBuild APIs and mentor the team.",
    );
    expect(result.title).toBe("Senior Engineer");
    expect(result.company).toBe("Acme Corp");
    expect(result.description).toContain("Build APIs");
  });

  it("parses pipe-separated header", () => {
    const result = parseJobPostingHeuristic("Product Manager | Globex\nCompany: Globex");
    expect(result.title).toBe("Product Manager");
    expect(result.company).toBe("Globex");
  });

  it("does not invent company from vague text", () => {
    const result = parseJobPostingHeuristic(
      "We are hiring!\n\nNo labeled company in this post.",
    );
    expect(result.company).toBe("");
  });
});