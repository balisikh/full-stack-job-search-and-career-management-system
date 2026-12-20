import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import {
  APPLICATION_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  SPONSORSHIP_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/constants";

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
      "Employment type",
      "Workplace",
      "Notice period",
      "Sponsorship",
      "Right to work",
      "Commute",
      "Offer salary",
      "Offer deadline",
      "Offer notes",
      "Follow-up",
      "Applied",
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
      app.employmentType ? EMPLOYMENT_TYPE_LABELS[app.employmentType] : "",
      app.workplace ? WORKPLACE_LABELS[app.workplace] : "",
      app.noticePeriod,
      app.sponsorship ? SPONSORSHIP_LABELS[app.sponsorship] : "",
      app.rightToWork == null ? "" : app.rightToWork ? "Confirmed" : "Not confirmed",
      app.commute,
      app.offerSalary,
      app.offerDeadline?.toISOString() ?? "",
      app.offerNotes,
      app.followUpAt?.toISOString() ?? "",
      app.appliedAt?.toISOString() ?? "",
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
