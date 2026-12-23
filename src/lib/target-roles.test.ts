import { describe, expect, it } from "vitest";
import { jobMatchesTargetRoles } from "./target-roles";

describe("jobMatchesTargetRoles", () => {
  it("matches a job title to a saved target role", () => {
    expect(jobMatchesTargetRoles("Full Stack Developer", ["Full Stack Developer"])).toBe(true);
    expect(jobMatchesTargetRoles("Junior Full Stack Developer", ["Full Stack Developer"])).toBe(
      true,
    );
  });

  it("ignores empty target roles and unrelated titles", () => {
    expect(jobMatchesTargetRoles("Software Tester", ["", "  "])).toBe(false);
    expect(jobMatchesTargetRoles("Web Designer", ["PHP Developer"])).toBe(false);
  });
});
