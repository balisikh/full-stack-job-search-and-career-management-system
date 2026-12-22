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
