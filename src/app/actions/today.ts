"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

const SNOOZE_DAYS = new Set([1, 3, 7]);

function revalidateTodayPaths() {
  revalidatePath("/", "layout");
  revalidatePath("/today");
  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  revalidatePath("/applications");
  revalidatePath("/contacts");
  revalidatePath("/reminders");
}

function snoozeDate(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export async function snoozeApplicationFollowUp(id: string, days: number): Promise<void> {
  const user = await requireUser();
  if (!SNOOZE_DAYS.has(days)) return;

  const application = await prisma.application.findFirst({
    where: { id, userId: user.id },
  });
  if (!application) return;

  await prisma.application.update({
    where: { id },
    data: { followUpAt: snoozeDate(days) },
  });
  revalidateTodayPaths();
  revalidatePath(`/applications/${id}`);
}

export async function completeApplicationFollowUp(id: string): Promise<void> {
  const user = await requireUser();
  const application = await prisma.application.findFirst({
    where: { id, userId: user.id },
  });
  if (!application) return;

  await prisma.application.update({
    where: { id },
    data: { followUpAt: null },
  });
  revalidateTodayPaths();
  revalidatePath(`/applications/${id}`);
}

export async function completeContactFollowUp(id: string): Promise<void> {
  const user = await requireUser();
  const contact = await prisma.contact.findFirst({
    where: { id, userId: user.id },
  });
  if (!contact) return;

  await prisma.contact.update({
    where: { id },
    data: { nextFollowUpAt: null, lastContactedAt: new Date() },
  });
  revalidateTodayPaths();
}

export async function snoozeContactFollowUp(id: string, days: number): Promise<void> {
  const user = await requireUser();
  if (!SNOOZE_DAYS.has(days)) return;

  const contact = await prisma.contact.findFirst({
    where: { id, userId: user.id },
  });
  if (!contact) return;

  await prisma.contact.update({
    where: { id },
    data: { nextFollowUpAt: snoozeDate(days) },
  });
  revalidateTodayPaths();
}

export async function snoozeReminder(id: string, days: number): Promise<void> {
  const user = await requireUser();
  if (!SNOOZE_DAYS.has(days)) return;

  const reminder = await prisma.reminder.findFirst({
    where: { id, userId: user.id },
  });
  if (!reminder) return;

  await prisma.reminder.update({
    where: { id },
    data: { dueAt: snoozeDate(days), done: false },
  });
  revalidateTodayPaths();
}
