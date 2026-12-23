import { addDaysToKey, londonDateKey, startOfLondonDay } from "@/lib/london";

export const CONTACT_FOLLOW_VIEWS = ["all", "due", "overdue", "none"] as const;
export type ContactFollowView = (typeof CONTACT_FOLLOW_VIEWS)[number];

export function contactFollowUpBucket(next: Date | null, now = new Date()) {
  if (!next) return "none" as const;
  const today = londonDateKey(now);
  const key = londonDateKey(next);
  if (key < today) return "overdue" as const;
  if (key === today) return "due" as const;
  return "later" as const;
}

export function contactFollowUpWhere(view: ContactFollowView, now = new Date()) {
  if (view === "none") return { nextFollowUpAt: null };
  const today = londonDateKey(now);
  if (view === "due") {
    return {
      nextFollowUpAt: {
        gte: startOfLondonDay(today),
        lt: startOfLondonDay(addDaysToKey(today, 1)),
      },
    };
  }
  if (view === "overdue") {
    return { nextFollowUpAt: { lt: startOfLondonDay(today) } };
  }
  return {};
}
