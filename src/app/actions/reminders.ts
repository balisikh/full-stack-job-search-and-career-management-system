"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

const reminderSchema = z.object({
  title: z.string().min(1).max(200),
  dueAt: z.string().min(1),
  applicationId: z.string().optional(),
  contactId: z.string().optional(),
});

export async function createReminder(formData: FormData) {
  const user = await requireUser();
  const parsed = reminderSchema.safeParse({
    title: formData.get("title"),
    dueAt: formData.get("dueAt"),
    applicationId: formData.get("applicationId") || undefined,
    contactId: formData.get("contactId") || undefined,
  });
  if (!parsed.success) return { error: "Title and due date are required." };

  if (parsed.data.applicationId) {
    const app = await prisma.application.findFirst({
      where: { id: parsed.data.applicationId, userId: user.id },
    });
    if (!app) return { error: "Application not found." };
  }
  if (parsed.data.contactId) {
    const contact = await prisma.contact.findFirst({
      where: { id: parsed.data.contactId, userId: user.id },
    });
    if (!contact) return { error: "Contact not found." };
  }

  await prisma.reminder.create({
    data: {
      userId: user.id,
      title: parsed.data.title.trim(),
      dueAt: new Date(parsed.data.dueAt),
      applicationId: parsed.data.applicationId ?? null,
      contactId: parsed.data.contactId ?? null,
    },
  });

  revalidatePath("/reminders");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  return { success: true };
}

export async function updateReminder(id: string, formData: FormData) {
  const user = await requireUser();
  const reminder = await prisma.reminder.findFirst({
    where: { id, userId: user.id },
  });
  if (!reminder) return { error: "Reminder not found." };

  const parsed = reminderSchema.safeParse({
    title: formData.get("title"),
    dueAt: formData.get("dueAt"),
    applicationId: formData.get("applicationId") || undefined,
    contactId: formData.get("contactId") || undefined,
  });
  if (!parsed.success) return { error: "Title and due date are required." };

  if (parsed.data.applicationId) {
    const app = await prisma.application.findFirst({
      where: { id: parsed.data.applicationId, userId: user.id },
    });
    if (!app) return { error: "Application not found." };
  }
  if (parsed.data.contactId) {
    const contact = await prisma.contact.findFirst({
      where: { id: parsed.data.contactId, userId: user.id },
    });
    if (!contact) return { error: "Contact not found." };
  }

  await prisma.reminder.update({
    where: { id },
    data: {
      title: parsed.data.title.trim(),
      dueAt: new Date(parsed.data.dueAt),
      applicationId: parsed.data.applicationId ?? null,
      contactId: parsed.data.contactId ?? null,
    },
  });

  revalidatePath("/reminders");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  return { success: true };
}

export async function deleteReminder(id: string) {
  const user = await requireUser();
  const reminder = await prisma.reminder.findFirst({
    where: { id, userId: user.id },
  });
  if (!reminder) return { error: "Reminder not found." };

  await prisma.reminder.delete({ where: { id } });
  revalidatePath("/reminders");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  return { success: true };
}

export async function toggleReminderDone(id: string, done: boolean): Promise<void> {
  const user = await requireUser();
  const reminder = await prisma.reminder.findFirst({
    where: { id, userId: user.id },
  });
  if (!reminder) return;

  await prisma.reminder.update({ where: { id }, data: { done } });
  revalidatePath("/reminders");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
}