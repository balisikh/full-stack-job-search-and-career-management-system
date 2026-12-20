import type {
  ApplicationStatus,
  EmploymentType,
  Sponsorship,
  Workplace,
} from "@prisma/client";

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
  { accent: string; badge: string; dot: string }
> = {
  SAVED: {
    accent: "border-l-slate-400",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    dot: "bg-slate-400",
  },
  APPLIED: {
    accent: "border-l-sky-500",
    badge: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    dot: "bg-sky-500",
  },
  SCREENING: {
    accent: "border-l-violet-500",
    badge: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  INTERVIEWING: {
    accent: "border-l-amber-500",
    badge: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  OFFER: {
    accent: "border-l-emerald-500",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  ACCEPTED: {
    accent: "border-l-green-600",
    badge: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    dot: "bg-green-600",
  },
  REJECTED: {
    accent: "border-l-red-500",
    badge: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    dot: "bg-red-500",
  },
  WITHDRAWN: {
    accent: "border-l-zinc-400",
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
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

export const CLOSED_PIPELINE_STATUSES: ApplicationStatus[] = ["REJECTED", "WITHDRAWN"];

export const REJECTION_REASONS = [
  "No response",
  "Skills mismatch",
  "Experience level",
  "Salary",
  "Location or commute",
  "Sponsorship or right to work",
  "Role filled",
  "Withdrew after process",
  "Other",
] as const;

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "PERMANENT",
  "CONTRACT",
  "TEMPORARY",
  "INTERNSHIP",
];

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  PERMANENT: "Permanent",
  CONTRACT: "Contract",
  TEMPORARY: "Temporary",
  INTERNSHIP: "Internship",
};

export const WORKPLACES: Workplace[] = ["ONSITE", "HYBRID", "REMOTE"];

export const WORKPLACE_LABELS: Record<Workplace, string> = {
  ONSITE: "On-site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

export const SPONSORSHIP_OPTIONS: Sponsorship[] = [
  "NOT_REQUIRED",
  "REQUIRED",
  "OFFERED",
  "UNKNOWN",
];

export const SPONSORSHIP_LABELS: Record<Sponsorship, string> = {
  NOT_REQUIRED: "Sponsorship not required",
  REQUIRED: "Sponsorship required",
  OFFERED: "Sponsorship offered",
  UNKNOWN: "Sponsorship unknown",
};

export const DOCUMENT_KINDS = ["CV", "COVER_LETTER", "OTHER"] as const;

export const DOCUMENT_KIND_LABELS: Record<(typeof DOCUMENT_KINDS)[number], string> = {
  CV: "CV",
  COVER_LETTER: "Cover letter",
  OTHER: "Other",
};
