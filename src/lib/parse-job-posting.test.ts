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

  it("structures HTML, CSS, JavaScript, and MySQL role details from a posting", () => {
    const result = parseJobPostingHeuristic(`Web Developer at Booking.com
Location: Manchester
Salary: £40,000 – £50,000
Hybrid role building booking pages.

Experience: 2+ years of web development.

Skills
- HTML
- CSS
- JavaScript
- MySQL

Duties
- Build accessible pages from designs.
- Write SQL queries for booking data.

Responsibilities
- Keep the website reliable for UK customers.`);

    expect(result.company).toBe("Booking.com");
    expect(result.location).toBe("Manchester");
    expect(result.salaryNotes).toContain("£40,000");
    expect(result.workplace).toBe("HYBRID");
    expect(result.description).toContain("Skills");
    expect(result.description).toContain("HTML");
    expect(result.description).toContain("MySQL");
    expect(result.description).toContain("Duties");
    expect(result.description).toContain("Responsibilities");
  });
});