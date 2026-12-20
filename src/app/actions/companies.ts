"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { parseStackInput } from "@/lib/company-tags";

const companySchema = z.object({
  name: z.string().min(1).max(200),
  website: z.string().url().optional().or(z.literal("")),
  notes: z.string().optional(),
  stack: z.string().optional(),
});

export async function createCompany(formData: FormData) {
  const user = await requireUser();
  const parsed = companySchema.safeParse({
    name: formData.get("name"),
    website: formData.get("website") || "",
    notes: formData.get("notes") || undefined,
    stack: formData.get("stack") || undefined,
  });
  if (!parsed.success) {
    return { error: "Company name is required. Check the website URL." };
  }

  try {
    await prisma.company.create({
      data: {
        userId: user.id,
        name: parsed.data.name.trim(),
        website: parsed.data.website || null,
        notes: parsed.data.notes?.trim() || null,
        stack: parseStackInput(parsed.data.stack ?? ""),
      },
    });
  } catch {
    return { error: "A company with this name already exists." };
  }

  revalidatePath("/companies");
  return { success: true };
}

export async function updateCompany(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.company.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { error: "Company not found." };

  const parsed = companySchema.safeParse({
    name: formData.get("name"),
    website: formData.get("website") || "",
    notes: formData.get("notes") || undefined,
    stack: formData.get("stack") || undefined,
  });
  if (!parsed.success) return { error: "Invalid company data." };

  try {
    await prisma.company.update({
      where: { id },
      data: {
        name: parsed.data.name.trim(),
        website: parsed.data.website || null,
        notes: parsed.data.notes?.trim() || null,
        stack: parseStackInput(parsed.data.stack ?? ""),
      },
    });
  } catch {
    return { error: "A company with this name already exists." };
  }

  revalidatePath("/companies");
  revalidatePath(`/companies/${id}`);
  return { success: true };
}

export async function deleteCompany(id: string) {
  const user = await requireUser();
  const company = await prisma.company.findFirst({
    where: { id, userId: user.id },
    include: { _count: { select: { applications: true } } },
  });
  if (!company) return { error: "Company not found." };
  // Applications cascade-delete with their company, so never remove one that still has any.
  if (company._count.applications > 0) {
    return { error: "Delete or move this company's applications first." };
  }

  await prisma.company.delete({ where: { id } });
  revalidatePath("/companies");
  return { success: true };
}