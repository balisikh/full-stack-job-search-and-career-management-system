import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime } from "@/lib/format";
import { matchSkills } from "@/lib/tech";
import { formatGbp, formatSalaryRange, resolvedSalaryFigures } from "@/lib/salary";
import { assessmentDisplayName } from "@/lib/assessment";
import {
  APPLICATION_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  SPONSORSHIP_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/constants";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";

function selectedIds(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value : value ? [value] : [];
  return [...new Set(raw.flatMap((item) => item.split(",")).map((item) => item.trim()).filter(Boolean))].slice(0, 3);
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string | string[] }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const ids = selectedIds(params.ids);
  const [applications, profile] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user.id },
      include: { company: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: { skills: true },
    }),
  ]);
  const selected = ids
    .map((id) => applications.find((application) => application.id === id))
    .filter((application): application is (typeof applications)[number] => Boolean(application));
  const skills = profile?.skills ?? [];

  const rows: Array<{ label: string; values: string[] }> = selected.length
    ? [
        { label: "Company", values: selected.map((app) => app.company.name) },
        { label: "Stage", values: selected.map((app) => APPLICATION_STATUS_LABELS[app.status]) },
        { label: "Location", values: selected.map((app) => app.location ?? "—") },
        {
          label: "Workplace",
          values: selected.map((app) => (app.workplace ? WORKPLACE_LABELS[app.workplace] : "—")),
        },
        {
          label: "Type",
          values: selected.map((app) =>
            app.employmentType ? EMPLOYMENT_TYPE_LABELS[app.employmentType] : "—",
          ),
        },
        {
          label: "Posting range",
          values: selected.map((app) => {
            const figures = resolvedSalaryFigures(app);
            return figures.min != null || figures.max != null
              ? formatSalaryRange(figures.min, figures.max)
              : (app.salaryNotes ?? "—");
          }),
        },
        {
          label: "Expected",
          values: selected.map((app) => formatGbp(resolvedSalaryFigures(app).expected)),
        },
        {
          label: "Offer",
          values: selected.map((app) => {
            const figures = resolvedSalaryFigures(app);
            return figures.offered != null ? formatGbp(figures.offered) : (app.offerSalary ?? "—");
          }),
        },
        {
          label: "Match",
          values: selected.map((app) =>
            skills.length ? `${matchSkills(skills, app.description ?? "").score}%` : "—",
          ),
        },
        { label: "Notice", values: selected.map((app) => app.noticePeriod ?? "—") },
        {
          label: "Sponsorship",
          values: selected.map((app) => (app.sponsorship ? SPONSORSHIP_LABELS[app.sponsorship] : "—")),
        },
        {
          label: "Follow-up",
          values: selected.map((app) => (app.followUpAt ? formatUkDateTime(app.followUpAt) : "—")),
        },
        {
          label: "Assessment",
          values: selected.map((app) =>
            app.assessmentDeadline || app.assessmentType
              ? `${assessmentDisplayName(app.assessmentType)}${app.assessmentDeadline ? ` · ${formatUkDateTime(app.assessmentDeadline)}` : ""}`
              : "—",
          ),
        },
        {
          label: "Offer deadline",
          values: selected.map((app) => (app.offerDeadline ? formatUkDateTime(app.offerDeadline) : "—")),
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <PageHeading
        title="Compare applications"
        description="Choose up to three roles and compare salary, workplace, match, stage, and deadlines."
      />

      <form action="/compare" className="space-y-4">
        <fieldset className="grid gap-2 rounded-xl border bg-card p-4 shadow-xs">
          <legend className="px-1 text-sm font-medium">Roles</legend>
          {applications.length === 0 ? (
            <p className="text-sm text-muted-foreground">Add an application before comparing roles.</p>
          ) : (
            applications.map((application) => (
              <label key={application.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="ids"
                  value={application.id}
                  defaultChecked={ids.includes(application.id)}
                />
                {application.title} · {application.company.name}
              </label>
            ))
          )}
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Compare</Button>
          {ids.length > 0 && (
            <Link href="/compare" className={buttonVariants({ variant: "ghost" })}>
              Clear
            </Link>
          )}
        </div>
      </form>

      {ids.length > 0 && selected.length < 2 ? (
        <EmptyState
          title="Choose at least two roles"
          description="Tick two or three applications, then compare them."
        />
      ) : selected.length >= 2 ? (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="px-3 py-2 text-left font-medium">Detail</th>
                {selected.map((application) => (
                  <th key={application.id} className="px-3 py-2 text-left font-medium">
                    <Link href={`/applications/${application.id}`} className="underline">
                      {application.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b last:border-0">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">{row.label}</th>
                  {row.values.map((value, index) => (
                    <td key={`${row.label}-${selected[index]?.id}`} className="px-3 py-2">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
