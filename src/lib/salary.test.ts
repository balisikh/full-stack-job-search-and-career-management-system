import { describe, expect, it } from "vitest";
import {
  formatSalaryRange,
  maxSalary,
  parseSalaryInput,
  parseSalaryValues,
  resolvedSalaryFigures,
  salaryFieldsFromForm,
  salaryMeetsTarget,
  salaryOverlapsMinimum,
} from "./salary";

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

  it("treats a target salary as met when the top of the range reaches it", () => {
    expect(salaryMeetsTarget("£70,000 – £85,000", 80000)).toBe(true);
    expect(salaryMeetsTarget("£55,000 – £65,000", 80000)).toBe(false);
    expect(maxSalary("£80,000 – £95,000")).toBe(95000);
  });

  it("fills structured salary fields from notes and offer text", () => {
    expect(parseSalaryInput("75000")).toBe(75000);
    expect(formatSalaryRange(70000, 85000)).toBe("£70,000 – £85,000");
    expect(
      salaryFieldsFromForm({
        salaryNotes: "£70,000 – £85,000",
        offerSalary: "£82,000",
      }),
    ).toMatchObject({
      salaryMin: 70000,
      salaryMax: 85000,
      offerSalaryAmount: 82000,
    });
    expect(
      resolvedSalaryFigures({
        salaryNotes: "£60,000 – £70,000",
        offerSalary: "£68,000",
      }),
    ).toMatchObject({ min: 60000, max: 70000, offered: 68000 });
  });
});
