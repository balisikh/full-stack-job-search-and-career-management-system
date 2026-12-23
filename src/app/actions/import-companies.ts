"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { parseCsv } from "@/lib/csv";
import { parseStackInput } from "@/lib/company-tags";

function headerIndex(headers: string[], name: string) {
  return headers.findIndex((header) => header.trim().toLowerCase() === name.toLowerCase());
}

function cell(row: string[], index: number) {
  return index >= 0 ? (row[index] ?? "").trim() : "";
}

function parseWebsite(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function importCompaniesCsv(formData: FormData) {
  const user = await requireUser();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose a CSV file exported from Career Compass." };
  }
  if (file.size > 1_000_000) {
    return { error: "CSV files must be under 1 MB." };
  }

  const rows = parseCsv(await file.text());
  if (rows.length < 2) {
    return { error: "The CSV needs a header row and at least one company." };
  }

  const headers = rows[0].map((header) => header.trim());
  const nameIndex = headerIndex(headers, "Name");
  if (nameIndex < 0) {
    return { error: "The CSV must include a Name column." };
  }

  let created = 0;
  let skipped = 0;

  for (const row of rows.slice(1)) {
    const name = cell(row, nameIndex);
    if (!name) {
      skipped += 1;
      continue;
    }

    const existing = await prisma.company.findFirst({
      where: { userId: user.id, name: { equals: name, mode: "insensitive" } },
    });
    if (existing) {
      skipped += 1;
      continue;
    }

    await prisma.company.create({
      data: {
        userId: user.id,
        name,
        website: parseWebsite(cell(row, headerIndex(headers, "Website"))),
        notes: cell(row, headerIndex(headers, "Notes")) || null,
        stack: parseStackInput(cell(row, headerIndex(headers, "Stack"))),
      },
    });
    created += 1;
  }

  revalidatePath("/companies");
  revalidatePath("/contacts");
  revalidatePath("/applications");

  return {
    success: true,
    message: `Imported ${created} compan${created === 1 ? "y" : "ies"}. Skipped ${skipped}.`,
  };
}
