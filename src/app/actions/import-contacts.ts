"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { findOrCreateCompany } from "@/lib/companies";
import { parseCsv } from "@/lib/csv";

function headerIndex(headers: string[], name: string) {
  return headers.findIndex((header) => header.trim().toLowerCase() === name.toLowerCase());
}

function cell(row: string[], index: number) {
  return index >= 0 ? (row[index] ?? "").trim() : "";
}

function parseDate(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseEmail(value: string) {
  if (!value) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
}

export async function importContactsCsv(formData: FormData) {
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
    return { error: "The CSV needs a header row and at least one contact." };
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

    const companyName = cell(row, headerIndex(headers, "Company"));
    const company = companyName ? await findOrCreateCompany(user.id, companyName) : null;
    const existing = await prisma.contact.findFirst({
      where: {
        userId: user.id,
        name: { equals: name, mode: "insensitive" },
        companyId: company?.id ?? null,
      },
    });
    if (existing) {
      skipped += 1;
      continue;
    }

    await prisma.contact.create({
      data: {
        userId: user.id,
        companyId: company?.id ?? null,
        name,
        role: cell(row, headerIndex(headers, "Role")) || null,
        email: parseEmail(cell(row, headerIndex(headers, "Email"))),
        phone: cell(row, headerIndex(headers, "Phone")) || null,
        lastContactedAt: parseDate(cell(row, headerIndex(headers, "Last contacted"))),
        nextFollowUpAt: parseDate(cell(row, headerIndex(headers, "Next follow-up"))),
        notes: cell(row, headerIndex(headers, "Notes")) || null,
      },
    });
    created += 1;
  }

  revalidatePath("/contacts");
  revalidatePath("/companies");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: `Imported ${created} contact${created === 1 ? "" : "s"}. Skipped ${skipped}.`,
  };
}
