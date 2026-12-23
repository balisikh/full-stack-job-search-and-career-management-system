export type CompletenessItem = {
  id: string;
  label: string;
  done: boolean;
};

export function applicationCompleteness(input: {
  jobUrl: string | null;
  location: string | null;
  salaryNotes: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  workplace: string | null;
  description: string | null;
  contactsCount: number;
  coverLetter: string | null;
  resumeVersionId: string | null;
  documentsCount: number;
  noticePeriod: string | null;
  sponsorship: string | null;
  rightToWork: boolean | null;
  commute: string | null;
}): { items: CompletenessItem[]; done: number; total: number } {
  const items: CompletenessItem[] = [
    { id: "jobUrl", label: "Job posting link", done: Boolean(input.jobUrl?.trim()) },
    { id: "location", label: "Location", done: Boolean(input.location?.trim()) },
    {
      id: "salary",
      label: "Salary",
      done: Boolean(input.salaryNotes?.trim()) || input.salaryMin != null || input.salaryMax != null,
    },
    { id: "workplace", label: "Workplace", done: Boolean(input.workplace) },
    { id: "role", label: "Job and role details", done: Boolean(input.description?.trim()) },
    { id: "contact", label: "Linked contact", done: input.contactsCount > 0 },
    { id: "coverLetter", label: "Cover letter", done: Boolean(input.coverLetter?.trim()) },
    {
      id: "resume",
      label: "Resume or uploaded file",
      done: Boolean(input.resumeVersionId) || input.documentsCount > 0,
    },
    { id: "notice", label: "Notice period", done: Boolean(input.noticePeriod?.trim()) },
    { id: "sponsorship", label: "Sponsorship", done: Boolean(input.sponsorship) },
    { id: "rightToWork", label: "Right to work", done: input.rightToWork != null },
    { id: "commute", label: "Commute", done: Boolean(input.commute?.trim()) },
  ];

  return {
    items,
    done: items.filter((item) => item.done).length,
    total: items.length,
  };
}
