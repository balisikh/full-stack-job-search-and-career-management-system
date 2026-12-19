import type { ApplicationStatus } from "@prisma/client";

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "SAVED",
  "APPLIED",
  "SCREENING",
  "INTERVIEWING",
  "OFFER",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
];

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  SCREENING: "Screening",
  INTERVIEWING: "Interviewing",
  OFFER: "Offer",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export const APPLICATION_STATUS_STYLES: Record<
  ApplicationStatus,
  { accent: string; badge: string; tint: string; dot: string }
> = {
  SAVED: {
    accent: "border-l-slate-400",
    badge: "bg-slate-100 text-slate-700",
    tint: "bg-slate-50",
    dot: "bg-slate-400",
  },
  APPLIED: {
    accent: "border-l-sky-500",
    badge: "bg-sky-100 text-sky-800",
    tint: "bg-sky-50",
    dot: "bg-sky-500",
  },
  SCREENING: {
    accent: "border-l-violet-500",
    badge: "bg-violet-100 text-violet-800",
    tint: "bg-violet-50",
    dot: "bg-violet-500",
  },
  INTERVIEWING: {
    accent: "border-l-amber-500",
    badge: "bg-amber-100 text-amber-900",
    tint: "bg-amber-50",
    dot: "bg-amber-500",
  },
  OFFER: {
    accent: "border-l-emerald-500",
    badge: "bg-emerald-100 text-emerald-800",
    tint: "bg-emerald-50",
    dot: "bg-emerald-500",
  },
  ACCEPTED: {
    accent: "border-l-green-600",
    badge: "bg-green-100 text-green-800",
    tint: "bg-green-50",
    dot: "bg-green-600",
  },
  REJECTED: {
    accent: "border-l-red-500",
    badge: "bg-red-100 text-red-800",
    tint: "bg-red-50",
    dot: "bg-red-500",
  },
  WITHDRAWN: {
    accent: "border-l-zinc-400",
    badge: "bg-zinc-100 text-zinc-700",
    tint: "bg-zinc-50",
    dot: "bg-zinc-400",
  },
};

export const ACTIVE_PIPELINE_STATUSES: ApplicationStatus[] = [
  "SAVED",
  "APPLIED",
  "SCREENING",
  "INTERVIEWING",
  "OFFER",
];