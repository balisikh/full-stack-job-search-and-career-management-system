import { addDaysToKey, londonDateKey, londonHour } from "@/lib/london";

export function followUpAfterApplying(now = new Date()) {
  const key = addDaysToKey(londonDateKey(now), 7);
  const followUp = new Date(`${key}T10:00:00.000Z`);
  const hour = londonHour(followUp);
  followUp.setUTCHours(followUp.getUTCHours() + (10 - hour));
  return followUp;
}
