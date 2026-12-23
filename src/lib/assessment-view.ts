import type { Prisma } from "@prisma/client";
import { londonDateKey, startOfLondonDay } from "@/lib/london";

export const ASSESSMENT_VIEWS = ["all", "upcoming", "overdue", "undated"] as const;
export type AssessmentView = (typeof ASSESSMENT_VIEWS)[number];

const hasAssessment: Prisma.ApplicationWhereInput = {
  OR: [
    { assessmentDeadline: { not: null } },
    { assessmentType: { not: null } },
    { assessmentUrl: { not: null } },
    { assessmentNotes: { not: null } },
  ],
};

export function assessmentWhere(view: AssessmentView, now = new Date()): Prisma.ApplicationWhereInput {
  const today = londonDateKey(now);
  if (view === "upcoming") {
    return { assessmentDeadline: { gte: startOfLondonDay(today) } };
  }
  if (view === "overdue") {
    return { assessmentDeadline: { lt: startOfLondonDay(today) } };
  }
  if (view === "undated") {
    return {
      assessmentDeadline: null,
      OR: [
        { assessmentType: { not: null } },
        { assessmentUrl: { not: null } },
        { assessmentNotes: { not: null } },
      ],
    };
  }
  return hasAssessment;
}

export function assessmentBucket(deadline: Date | null, now = new Date()) {
  if (!deadline) return "undated" as const;
  const key = londonDateKey(deadline);
  const today = londonDateKey(now);
  if (key < today) return "overdue" as const;
  if (key === today) return "upcoming" as const;
  return "later" as const;
}
