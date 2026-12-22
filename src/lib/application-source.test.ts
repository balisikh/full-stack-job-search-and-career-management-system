import { describe, expect, it } from "vitest";
import { inferApplicationSource } from "./application-source";

describe("inferApplicationSource", () => {
  it("treats a company careers link as the company site", () => {
    expect(inferApplicationSource("https://monzo.com/careers")).toBe("COMPANY_SITE");
  });

  it("recognises LinkedIn", () => {
    expect(inferApplicationSource("https://www.linkedin.com/jobs/view/123")).toBe("LINKEDIN");
  });

  it("leaves a blank URL unset", () => {
    expect(inferApplicationSource("")).toBeNull();
    expect(inferApplicationSource("not a url")).toBeNull();
  });
});
