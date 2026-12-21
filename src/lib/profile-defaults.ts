import type { Sponsorship } from "@prisma/client";

export type ProfileApplicationDefaults = {
  noticePeriod: string | null;
  sponsorship: Sponsorship | null;
  rightToWork: boolean | null;
  commute: string | null;
};

export function applyProfileDefaults<
  T extends {
    noticePeriod: string | null;
    sponsorship: Sponsorship | null;
    rightToWork: boolean | null;
    commute: string | null;
  },
>(details: T, profile: ProfileApplicationDefaults | null | undefined): T {
  if (!profile) return details;
  return {
    ...details,
    noticePeriod: details.noticePeriod || profile.noticePeriod,
    sponsorship: details.sponsorship ?? profile.sponsorship,
    rightToWork: details.rightToWork ?? profile.rightToWork,
    commute: details.commute || profile.commute,
  };
}
