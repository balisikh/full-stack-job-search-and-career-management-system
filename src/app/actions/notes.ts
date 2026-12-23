"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

const noteSchema = z.object({
  body: z.string().min(1),
  applicationId: z.string().optional(),
  companyId: z.string().optional(),
  contactId: z.string().optional(),
});

function revalidateNotePaths(note: {
  applicationId?: string | null;
  companyId?: string | null;
  contactId?: string | null;
}) {
  if (note.applicationId) revalidatePath(`/applications/${note.applicationId}`);
  if (note.companyId) revalidatePath(`/companies/${note.companyId}`);
  if (note.contactId) revalidatePath(`/contacts/${note.contactId}`);
  revalidatePath("/companies");
  revalidatePath("/contacts");
  revalidatePath("/notes");
}

export async function createNote(formData: FormData) {
  const user = await requireUser();
  const parsed = noteSchema.safeParse({
    body: formData.get("body"),
    applicationId: formData.get("applicationId") || undefined,
    companyId: formData.get("companyId") || undefined,
    contactId: formData.get("contactId") || undefined,
  });
  if (!parsed.success) return { error: "Note cannot be empty." };

  const { applicationId, companyId, contactId } = parsed.data;
  if (!applicationId && !companyId && !contactId) {
    return { error: "Link the note to an application, company, or contact." };
  }

  if (applicationId) {
    const app = await prisma.application.findFirst({
      where: { id: applicationId, userId: user.id },
    });
    if (!app) return { error: "Application not found." };
  }
  if (companyId) {
    const company = await prisma.company.findFirst({
      where: { id: companyId, userId: user.id },
    });
    if (!company) return { error: "Company not found." };
  }
  if (contactId) {
    const contact = await prisma.contact.findFirst({
      where: { id: contactId, userId: user.id },
    });
    if (!contact) return { error: "Contact not found." };
  }

  await prisma.note.create({
    data: {
      userId: user.id,
      body: parsed.data.body.trim(),
      applicationId: applicationId ?? null,
      companyId: companyId ?? null,
      contactId: contactId ?? null,
    },
  });

  revalidateNotePaths({ applicationId, companyId, contactId });
  return { success: true };
}

export async function updateNote(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { error: "Note not found." };

  const body = formData.get("body")?.toString().trim() ?? "";
  if (!body) return { error: "Note cannot be empty." };

  await prisma.note.update({
    where: { id },
    data: { body },
  });

  revalidateNotePaths(existing);
  return { success: true };
}

export async function deleteNote(id: string) {
  const user = await requireUser();
  const existing = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { error: "Note not found." };

  await prisma.note.delete({ where: { id } });
  revalidateNotePaths(existing);
  return { success: true };
}
