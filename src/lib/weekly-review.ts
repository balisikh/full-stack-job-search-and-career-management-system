import { prisma } from "@/lib/db";
import { addDaysToKey, londonDateKey, startOfLondonWeek } from "@/lib/london";

const QUIET_DAYS = 14;
const QUIET_STATUSES = ["APPLIED", "SCREENING", "INTERVIEWING"] as const;

function keyRange(startKey: string, endKey: string) {
  return { startKey, endKey };
}

function inKeyRange(date: Date | null, startKey: string, endKey: string) {
  if (!date) return false;
  const key = londonDateKey(date);
  return key >= startKey && key <= endKey;
}

export async function buildWeeklyReview(userId: string, now = new Date()) {
  const thisWeekStart = startOfLondonWeek(now);
  const lastWeekStart = addDaysToKey(thisWeekStart, -7);
  const lastWeekEnd = addDaysToKey(thisWeekStart, -1);
  const thisWeekEnd = addDaysToKey(thisWeekStart, 6);
  const quietBefore = new Date(now.getTime() - QUIET_DAYS * 24 * 60 * 60 * 1000);

  const [applications, interviews] = await Promise.all([
    prisma.application.findMany({
      where: { userId },
      include: { company: true },
    }),
    prisma.interview.findMany({
      where: { application: { userId } },
      include: { application: { include: { company: true } } },
    }),
  ]);

  const summarise = (range: { startKey: string; endKey: string }) => ({
    applied: applications.filter((app) => inKeyRange(app.appliedAt, range.startKey, range.endKey)),
    interviews: interviews.filter((interview) =>
      inKeyRange(interview.scheduledAt, range.startKey, range.endKey),
    ),
  });

  return {
    lastWeek: {
      ...keyRange(lastWeekStart, lastWeekEnd),
      ...summarise(keyRange(lastWeekStart, lastWeekEnd)),
    },
    thisWeek: {
      ...keyRange(thisWeekStart, thisWeekEnd),
      ...summarise(keyRange(thisWeekStart, thisWeekEnd)),
    },
    offersWaiting: applications.filter((app) => app.status === "OFFER"),
    quiet: applications.filter(
      (app) =>
        QUIET_STATUSES.includes(app.status as (typeof QUIET_STATUSES)[number]) &&
        app.updatedAt < quietBefore,
    ),
  };
}
