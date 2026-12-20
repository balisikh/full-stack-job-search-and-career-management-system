import { prisma } from "@/lib/db";
import { ACTIVE_PIPELINE_STATUSES } from "@/lib/constants";

export async function countOverdueItems(userId: string, now = new Date()) {
  const [followUps, reminders, contacts] = await Promise.all([
    prisma.application.count({
      where: {
        userId,
        followUpAt: { lt: now },
        status: { in: ACTIVE_PIPELINE_STATUSES },
      },
    }),
    prisma.reminder.count({
      where: { userId, done: false, dueAt: { lt: now } },
    }),
    prisma.contact.count({
      where: { userId, nextFollowUpAt: { lt: now } },
    }),
  ]);

  return followUps + reminders + contacts;
}
