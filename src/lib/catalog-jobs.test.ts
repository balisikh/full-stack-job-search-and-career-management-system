import { describe, expect, it } from "vitest";
import { catalogJobSlug, parseCatalogJobForm, pipelineJobKey } from "./catalog-jobs";

describe("catalog jobs", () => {
  it("builds a stable pipeline key and custom slug", () => {
    expect(pipelineJobKey("Monzo", "Senior Full-Stack Engineer")).toBe(
      "monzo::senior full-stack engineer",
    );
    expect(catalogJobSlug("Web Developer", "Acme Ltd")).toBe("mine-web-developer-acme-ltd");
  });

  it("requires the catalog fields and a valid apply link", () => {
    const form = new FormData();
    form.set("title", "Web Developer");
    form.set("company", "Acme Ltd");
    form.set("location", "London");
    form.set("workplace", "HYBRID");
    form.set("employmentType", "PERMANENT");
    form.set("salaryNotes", "£50,000 – £60,000");
    form.set("experience", "1+ years");
    form.set("summary", "Build accessible pages.");
    form.set("skills", "HTML, CSS, JavaScript");
    form.set("duties", "Build pages\nFix bugs");
    form.set("responsibilities", "Ship features");
    form.set("applyUrl", "https://example.com/jobs");

    const parsed = parseCatalogJobForm(form);
    expect(parsed.data?.skills).toEqual(["HTML", "CSS", "JavaScript"]);

    form.set("applyUrl", "not-a-url");
    expect(parseCatalogJobForm(form)).toEqual({ error: "Apply link must be a valid URL." });
  });
});
