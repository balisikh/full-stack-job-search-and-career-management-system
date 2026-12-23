import { prisma } from "@/lib/db";
import { ACTIVE_PIPELINE_STATUSES } from "@/lib/constants";
import { interviewNeedsDebrief } from "@/lib/interview-debrief";

export async function countOverdueItems(userId: string, now = new Date()) {
  const [followUps, reminders, contacts, interviews] = await Promise.all([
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
    prisma.interview.findMany({
      where: {
        application: { userId },
        scheduledAt: { lt: now },
      },
      select: {
        scheduledAt: true,
        debriefQuestions: true,
        debriefWentWell: true,
        debriefNextStep: true,
        debriefRating: true,
      },
    }),
  ]);

  const debriefs = interviews.filter((interview) => interviewNeedsDebrief(interview, now)).length;
  return followUps + reminders + contacts + debriefs;
}
