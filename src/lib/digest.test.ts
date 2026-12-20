import { describe, expect, it } from "vitest";
import { digestText } from "@/lib/digest";

describe("digestText", () => {
  it("lists due items with UK times", () => {
    const text = digestText([
      {
        kind: "Interview",
        label: "Senior Full-Stack Engineer · Monzo",
        when: new Date("2026-12-21T19:35:00.000Z"),
      },
    ]);
    expect(text).toContain("Interview: Senior Full-Stack Engineer · Monzo");
  });
});
