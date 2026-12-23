export function parseSalaryValues(text: string | null | undefined): number[] {
  if (!text) return [];
  return [...text.matchAll(/£?\s*([\d,]+(?:\.\d+)?)\s*(k)?/gi)]
    .map((match) => {
      const amount = Number(match[1].replace(/,/g, ""));
      if (!Number.isFinite(amount) || amount <= 0) return null;
      return match[2] ? amount * 1000 : amount;
    })
    .filter((value): value is number => value != null);
}

export function salaryOverlapsMinimum(text: string | null | undefined, minimum: number): boolean {
  const values = parseSalaryValues(text);
  if (values.length === 0) return false;
  return Math.max(...values) >= minimum;
}

export function maxSalary(text: string | null | undefined): number | null {
  const values = parseSalaryValues(text);
  return values.length ? Math.max(...values) : null;
}

export function salaryMeetsTarget(text: string | null | undefined, target: number): boolean {
  return salaryOverlapsMinimum(text, target);
}

export function parseSalaryInput(value: string | null | undefined): number | null {
  if (!value?.trim()) return null;
  const values = parseSalaryValues(value);
  if (values.length > 0) return Math.round(values[0]);
  const amount = Number(value.replace(/[£,\s]/g, ""));
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) return null;
  return Math.round(amount);
}

export function salaryBoundsFromNotes(text: string | null | undefined): {
  min: number | null;
  max: number | null;
} {
  const values = parseSalaryValues(text);
  if (values.length === 0) return { min: null, max: null };
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function formatGbp(amount: number | null | undefined): string {
  if (amount == null) return "—";
  return `£${amount.toLocaleString("en-GB")}`;
}

export function formatSalaryRange(min: number | null | undefined, max: number | null | undefined) {
  if (min != null && max != null && min !== max) return `${formatGbp(min)} – ${formatGbp(max)}`;
  if (max != null) return formatGbp(max);
  if (min != null) return formatGbp(min);
  return "—";
}

export function resolvedSalaryFigures(input: {
  salaryNotes?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryExpected?: number | null;
  offerSalary?: string | null;
  offerSalaryAmount?: number | null;
}) {
  const bounds = salaryBoundsFromNotes(input.salaryNotes);
  const offeredFromText = parseSalaryValues(input.offerSalary);
  return {
    min: input.salaryMin ?? bounds.min,
    max: input.salaryMax ?? bounds.max,
    expected: input.salaryExpected ?? null,
    offered:
      input.offerSalaryAmount ??
      (offeredFromText.length > 0 ? Math.max(...offeredFromText) : null),
  };
}

export function salaryFieldsFromForm(input: {
  salaryNotes?: string | null;
  salaryMin?: string | null;
  salaryMax?: string | null;
  salaryExpected?: string | null;
  offerSalary?: string | null;
  offerSalaryAmount?: string | null;
}) {
  const notes = input.salaryNotes?.trim() || null;
  const bounds = salaryBoundsFromNotes(notes);
  const offerText = input.offerSalary?.trim() || null;
  const offeredFromText = parseSalaryValues(offerText);
  const salaryMin = parseSalaryInput(input.salaryMin) ?? bounds.min;
  const salaryMax = parseSalaryInput(input.salaryMax) ?? bounds.max;
  const salaryExpected = parseSalaryInput(input.salaryExpected);
  const offerSalaryAmount =
    parseSalaryInput(input.offerSalaryAmount) ??
    (offeredFromText.length > 0 ? Math.max(...offeredFromText) : null);

  return {
    salaryNotes:
      notes ||
      (salaryMin != null || salaryMax != null ? formatSalaryRange(salaryMin, salaryMax) : null),
    salaryMin,
    salaryMax,
    salaryExpected,
    offerSalary: offerText || (offerSalaryAmount != null ? formatGbp(offerSalaryAmount) : null),
    offerSalaryAmount,
  };
}
