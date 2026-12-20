import { describe, expect, it } from "vitest";
import { parseSalaryValues, salaryOverlapsMinimum } from "./salary";

describe("salary", () => {
  it("reads pound ranges from salary notes", () => {
    expect(parseSalaryValues("£70,000 – £85,000")).toEqual([70000, 85000]);
    expect(parseSalaryValues("£75,000")).toEqual([75000]);
  });

  it("keeps roles whose top of range meets the minimum", () => {
    expect(salaryOverlapsMinimum("£55,000 – £65,000", 60000)).toBe(true);
    expect(salaryOverlapsMinimum("£45,000 – £58,000", 60000)).toBe(false);
    expect(salaryOverlapsMinimum(null, 60000)).toBe(false);
  });
});
