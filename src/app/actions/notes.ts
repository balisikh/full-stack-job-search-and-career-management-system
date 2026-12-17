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

export async function createNote(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = noteSchema.safeParse({
    body: formData.get("body"),
    applicationId: formData.get("applicationId") || undefined,
    companyId: formData.get("companyId") || undefined,
    contactId: formData.get("contactId") || undefined,
  });
  if (!parsed.success) return;

  const { applicationId, companyId, contactId } = parsed.data;
  if (!applicationId && !companyId && !contactId) {
    return;
  }

  if (applicationId) {
    const app = await prisma.application.findFirst({
      where: { id: applicationId, userId: user.id },
    });
    if (!app) return;
  }
  if (companyId) {
    const company = await prisma.company.findFirst({
      where: { id: companyId, userId: user.id },
    });
    if (!company) return;
  }
  if (contactId) {
    const contact = await prisma.contact.findFirst({
      where: { id: contactId, userId: user.id },
    });
    if (!contact) return;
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

  if (applicationId) revalidatePath(`/applications/${applicationId}`);
  revalidatePath("/companies");
  revalidatePath("/contacts");
}