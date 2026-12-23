import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from "date-fns";
import type { Goal, GoalPeriod, GoalType } from "@prisma/client";
import { prisma } from "@/lib/db";

export function getPeriodBounds(
  period: GoalPeriod,
  reference = new Date(),
): { periodStart: Date; periodEnd: Date } {
  if (period === "WEEKLY") {
    return {
      periodStart: startOfWeek(reference, { weekStartsOn: 1 }),
      periodEnd: endOfWeek(reference, { weekStartsOn: 1 }),
    };
  }
  return {
    periodStart: startOfMonth(reference),
    periodEnd: endOfMonth(reference),
  };
}

export function goalNeedsRenew(goal: { periodEnd: Date }, now = new Date()) {
  return goal.periodEnd < now;
}

export function goalIsCurrent(
  goal: { periodStart: Date; periodEnd: Date },
  now = new Date(),
) {
  return goal.periodStart <= now && goal.periodEnd >= now;
}

export async function computeGoalProgress(userId: string, goal: Goal): Promise<number> {
  if (goal.type === "CUSTOM") {
    return goal.manualCount;
  }

  if (goal.type === "APPLICATIONS_SUBMITTED") {
    const count = await prisma.application.count({
      where: {
        userId,
        appliedAt: {
          gte: goal.periodStart,
          lte: goal.periodEnd,
        },
        status: { not: "SAVED" },
      },
    });
    return count;
  }

  if (goal.type === "INTERVIEWS_COMPLETED") {
    const count = await prisma.interview.count({
      where: {
        application: { userId },
        scheduledAt: {
          gte: goal.periodStart,
          lte: goal.periodEnd < new Date() ? goal.periodEnd : new Date(),
        },
      },
    });
    return count;
  }

  return 0;
}

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  APPLICATIONS_SUBMITTED: "Applications submitted",
  INTERVIEWS_COMPLETED: "Interviews completed",
  CUSTOM: "Custom",
};
