import { describe, expect, it } from "vitest";
import { parseCsv, toCsv } from "@/lib/csv";

describe("parseCsv", () => {
  it("round-trips quoted commas and escaped quotes", () => {
    const csv = toCsv(
      ["Role", "Notes"],
      [["Engineer", 'London, hybrid with a "lead" title']],
    );
    expect(parseCsv(csv)).toEqual([
      ["Role", "Notes"],
      ["Engineer", 'London, hybrid with a "lead" title'],
    ]);
  });
});
