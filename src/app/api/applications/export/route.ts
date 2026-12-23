import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import {
  APPLICATION_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  SPONSORSHIP_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/constants";
import { APPLICATION_SOURCE_LABELS } from "@/lib/application-source";

export async function GET() {
  const user = await requireUser();
  const applications = await prisma.application.findMany({
    where: { userId: user.id },
    include: { company: true, resumeVersion: true },
    orderBy: { updatedAt: "desc" },
  });

  const csv = toCsv(
    [
      "Role",
      "Company",
      "Status",
      "Location",
      "Salary notes",
      "Salary min",
      "Salary max",
      "Expected salary",
      "Employment type",
      "Workplace",
      "Notice period",
      "Sponsorship",
      "Right to work",
      "Commute",
      "Offer salary",
      "Offer salary amount",
      "Offer deadline",
      "Assessment deadline",
      "Assessment type",
      "Assessment URL",
      "Assessment notes",
      "Offer notes",
      "Follow-up",
      "Applied",
      "Source",
      "Job URL",
      "Resume",
      "Updated",
    ],
    applications.map((app) => [
      app.title,
      app.company.name,
      APPLICATION_STATUS_LABELS[app.status],
      app.location,
      app.salaryNotes,
      app.salaryMin ?? "",
      app.salaryMax ?? "",
      app.salaryExpected ?? "",
      app.employmentType ? EMPLOYMENT_TYPE_LABELS[app.employmentType] : "",
      app.workplace ? WORKPLACE_LABELS[app.workplace] : "",
      app.noticePeriod,
      app.sponsorship ? SPONSORSHIP_LABELS[app.sponsorship] : "",
      app.rightToWork == null ? "" : app.rightToWork ? "Confirmed" : "Not confirmed",
      app.commute,
      app.offerSalary,
      app.offerSalaryAmount ?? "",
      app.offerDeadline?.toISOString() ?? "",
      app.assessmentDeadline?.toISOString() ?? "",
      app.assessmentType,
      app.assessmentUrl,
      app.assessmentNotes,
      app.offerNotes,
      app.followUpAt?.toISOString() ?? "",
      app.appliedAt?.toISOString() ?? "",
      app.source ? APPLICATION_SOURCE_LABELS[app.source] : "",
      app.jobUrl,
      app.resumeVersion?.name ?? "",
      app.updatedAt.toISOString(),
    ]),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="career-compass-applications.csv"',
    },
  });
}
