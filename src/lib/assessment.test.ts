import { describe, expect, it } from "vitest";
import { assessmentDisplayName, assessmentEventLabel, isHttpUrl } from "./assessment";

describe("assessment helpers", () => {
  it("accepts only http and https URLs", () => {
    expect(isHttpUrl("https://example.com/test")).toBe(true);
    expect(isHttpUrl("http://example.com/test")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("not a url")).toBe(false);
  });

  it("falls back to Assessment when no type is saved", () => {
    expect(assessmentDisplayName("  ")).toBe("Assessment");
    expect(assessmentDisplayName("Online test")).toBe("Online test");
    expect(
      assessmentEventLabel({
        title: "Software Engineer",
        company: { name: "Monzo" },
        assessmentType: "Take-home",
      }),
    ).toBe("Take-home: Software Engineer · Monzo");
  });
});
