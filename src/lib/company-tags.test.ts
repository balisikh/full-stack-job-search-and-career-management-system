import { describe, expect, it } from "vitest";
import { companyTags } from "./company-tags";

describe("companyTags", () => {
  it("adds HTML and CSS to web stacks that omit them", () => {
    expect(companyTags("UK retail · Stack: Java, JavaScript, React")).toEqual([
      "UK",
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Java",
    ]);
  });

  it("adds HTML and CSS for WordPress and PHP stacks", () => {
    expect(companyTags("Hosting · Stack: PHP, WordPress, MySQL")).toEqual([
      "HTML",
      "CSS",
      "PHP",
      "WordPress",
      "MySQL",
    ]);
  });

  it("does not invent HTML and CSS for notes with no web stack", () => {
    expect(companyTags("Public broadcaster, Salford/London.")).toEqual([]);
    expect(companyTags("Stack: Java, Go, Kotlin")).toEqual(["Java", "Kotlin", "Go"]);
  });

  it("does not duplicate HTML or CSS already named in the notes", () => {
    expect(companyTags("Stack: HTML, CSS, JavaScript")).toEqual(["HTML", "CSS", "JavaScript"]);
  });
});
