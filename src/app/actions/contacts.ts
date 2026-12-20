"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

const contactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  role: z.string().optional(),
  companyId: z.string().optional(),
  notes: z.string().optional(),
});

export async function createContact(formData: FormData) {
  const user = await requireUser();
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email") || "",
    phone: formData.get("phone") || undefined,
    role: formData.get("role") || undefined,
    companyId: formData.get("companyId") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: "Name is required. Check the email format." };

  if (parsed.data.companyId) {
    const company = await prisma.company.findFirst({
      where: { id: parsed.data.companyId, userId: user.id },
    });
    if (!company) return { error: "Company not found." };
  }

  await prisma.contact.create({
    data: {
      userId: user.id,
      name: parsed.data.name.trim(),
      email: parsed.data.email || null,
      phone: parsed.data.phone?.trim() || null,
      role: parsed.data.role?.trim() || null,
      companyId: parsed.data.companyId || null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  revalidatePath("/contacts");
  return { success: true };
}

export async function updateContact(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.contact.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { error: "Contact not found." };

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email") || "",
    phone: formData.get("phone") || undefined,
    role: formData.get("role") || undefined,
    companyId: formData.get("companyId") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: "Invalid contact data." };

  await prisma.contact.update({
    where: { id },
    data: {
      name: parsed.data.name.trim(),
      email: parsed.data.email || null,
      phone: parsed.data.phone?.trim() || null,
      role: parsed.data.role?.trim() || null,
      companyId: parsed.data.companyId || null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  revalidatePath("/contacts");
  return { success: true };
}

export async function deleteContact(id: string) {
  const user = await requireUser();
  const existing = await prisma.contact.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { error: "Contact not found." };

  await prisma.contact.delete({ where: { id } });
  revalidatePath("/contacts");
  revalidatePath("/reminders");
  return { success: true };
}