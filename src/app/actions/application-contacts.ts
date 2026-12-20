"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

function revalidateLinks(applicationId: string, companyId: string) {
  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/applications/${applicationId}/prep`);
  revalidatePath("/contacts");
  revalidatePath(`/companies/${companyId}`);
}

export async function linkContactToApplication(applicationId: string, formData: FormData) {
  const user = await requireUser();
  const contactId = String(formData.get("contactId") ?? "").trim();
  if (!contactId) return { error: "Choose a contact to link." };

  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId: user.id },
    select: { id: true, companyId: true },
  });
  if (!application) return { error: "Application not found." };

  const contact = await prisma.contact.findFirst({
    where: { id: contactId, userId: user.id },
  });
  if (!contact) return { error: "Contact not found." };

  await prisma.application.update({
    where: { id: applicationId },
    data: { contacts: { connect: { id: contactId } } },
  });

  revalidateLinks(applicationId, application.companyId);
  return { success: true };
}

export async function unlinkContactFromApplication(applicationId: string, contactId: string) {
  const user = await requireUser();
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId: user.id },
    select: { id: true, companyId: true },
  });
  if (!application) return { error: "Application not found." };

  const contact = await prisma.contact.findFirst({
    where: { id: contactId, userId: user.id },
  });
  if (!contact) return { error: "Contact not found." };

  await prisma.application.update({
    where: { id: applicationId },
    data: { contacts: { disconnect: { id: contactId } } },
  });

  revalidateLinks(applicationId, application.companyId);
  return { success: true };
}
