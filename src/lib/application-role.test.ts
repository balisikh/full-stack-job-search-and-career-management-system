import { describe, expect, it } from "vitest";
import { formatWebJobDescription, getWebJob } from "./web-jobs";
import {
  applicationRoleSummary,
  formatApplicationRoleDescription,
  parseApplicationRoleDetails,
} from "./application-role";

describe("application role details", () => {
  it("reads job summary and role sections from a catalog description", () => {
    const job = getWebJob("web-developer-sky");
    expect(job).toBeDefined();
    const details = parseApplicationRoleDetails(formatWebJobDescription(job!));

    expect(details.structured).toBe(true);
    expect(details.summary).toContain("Sky");
    expect(details.experience).toContain("2+ years");
    expect(details.skills).toContain("React");
    expect(details.duties.length).toBeGreaterThan(0);
    expect(details.responsibilities.length).toBeGreaterThan(0);
  });

  it("reads Windows line endings used on saved applications", () => {
    const details = parseApplicationRoleDetails(
      "Develop Python backend services.\r\n\r\nExperience: 3+ years building APIs.\r\n\r\nSkills\r\n- Python\r\n- SQL\r\n\r\nDuties\r\n- Design services.\r\n\r\nResponsibilities\r\n- Keep data secure.",
    );

    expect(details.summary).toBe("Develop Python backend services.");
    expect(details.experience).toBe("3+ years building APIs.");
    expect(details.skills).toEqual(["Python", "SQL"]);
    expect(details.duties).toEqual(["Design services."]);
    expect(details.responsibilities).toEqual(["Keep data secure."]);
    expect(applicationRoleSummary("Develop Python backend services.\r\n\r\nExperience: 3+ years")).toBe(
      "Develop Python backend services.",
    );
  });

  it("keeps an unstructured posting as the job summary", () => {
    const details = parseApplicationRoleDetails("Build internal tools for the finance team.");
    expect(details.structured).toBe(false);
    expect(details.summary).toBe("Build internal tools for the finance team.");
    expect(details.skills).toEqual([]);
  });

  it("rebuilds a structured description from edited role fields", () => {
    const description = formatApplicationRoleDescription({
      summary: "Build booking pages.",
      experience: "2+ years",
      skills: ["HTML", "CSS", "JavaScript", "MySQL"],
      duties: ["Write accessible UI."],
      responsibilities: ["Keep pages reliable."],
    });

    expect(parseApplicationRoleDetails(description).skills).toEqual([
      "HTML",
      "CSS",
      "JavaScript",
      "MySQL",
    ]);
  });
});
