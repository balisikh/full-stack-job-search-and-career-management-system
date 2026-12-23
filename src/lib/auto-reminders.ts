import { prisma } from "@/lib/db";

export const REMINDER_SOURCE = {
  INTERVIEW: "INTERVIEW",
  OFFER_DEADLINE: "OFFER_DEADLINE",
  ASSESSMENT: "ASSESSMENT",
} as const;

export type ReminderSourceKind = (typeof REMINDER_SOURCE)[keyof typeof REMINDER_SOURCE];

async function syncSourceReminder(input: {
  userId: string;
  applicationId: string;
  sourceKind: ReminderSourceKind;
  sourceId: string;
  title: string;
  dueAt: Date | null;
}) {
  const existing = await prisma.reminder.findFirst({
    where: {
      userId: input.userId,
      sourceKind: input.sourceKind,
      sourceId: input.sourceId,
    },
  });

  if (!input.dueAt) {
    if (existing) {
      await prisma.reminder.delete({ where: { id: existing.id } });
    }
    return;
  }

  if (!existing) {
    await prisma.reminder.create({
      data: {
        userId: input.userId,
        title: input.title,
        dueAt: input.dueAt,
        applicationId: input.applicationId,
        sourceKind: input.sourceKind,
        sourceId: input.sourceId,
      },
    });
    return;
  }

  const dueChanged = existing.dueAt.getTime() !== input.dueAt.getTime();
  await prisma.reminder.update({
    where: { id: existing.id },
    data: {
      title: input.title,
      dueAt: input.dueAt,
      applicationId: input.applicationId,
      done: dueChanged ? false : existing.done,
    },
  });
}

export async function syncApplicationDeadlineReminders(input: {
  userId: string;
  applicationId: string;
  title: string;
  companyName: string;
  offerDeadline: Date | null;
  assessmentDeadline: Date | null;
  assessmentType?: string | null;
}) {
  const label = `${input.title} · ${input.companyName}`;
  const assessmentName = input.assessmentType?.trim() || "Assessment";
  await syncSourceReminder({
    userId: input.userId,
    applicationId: input.applicationId,
    sourceKind: REMINDER_SOURCE.OFFER_DEADLINE,
    sourceId: input.applicationId,
    title: `Offer deadline: ${label}`,
    dueAt: input.offerDeadline,
  });
  await syncSourceReminder({
    userId: input.userId,
    applicationId: input.applicationId,
    sourceKind: REMINDER_SOURCE.ASSESSMENT,
    sourceId: input.applicationId,
    title: `${assessmentName} deadline: ${label}`,
    dueAt: input.assessmentDeadline,
  });
}

export async function syncInterviewReminder(input: {
  userId: string;
  applicationId: string;
  interviewId: string;
  title: string;
  companyName: string;
  scheduledAt: Date | null;
}) {
  await syncSourceReminder({
    userId: input.userId,
    applicationId: input.applicationId,
    sourceKind: REMINDER_SOURCE.INTERVIEW,
    sourceId: input.interviewId,
    title: `Interview: ${input.title} · ${input.companyName}`,
    dueAt: input.scheduledAt,
  });
}

export async function deleteApplicationAutoReminders(userId: string, applicationId: string) {
  await prisma.reminder.deleteMany({
    where: {
      userId,
      applicationId,
      sourceKind: { not: null },
    },
  });
}
