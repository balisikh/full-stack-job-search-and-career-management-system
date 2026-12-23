import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime } from "@/lib/format";
import { assessmentDisplayName } from "@/lib/assessment";
import { ASSESSMENT_VIEWS, assessmentBucket, assessmentWhere, type AssessmentView } from "@/lib/assessment-view";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function assessmentsHref(q: string, view: AssessmentView) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (view !== "all") params.set("view", view);
  const query = params.toString();
  return query ? `/assessments?${query}` : "/assessments";
}

export default async function AssessmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; view?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const view = ASSESSMENT_VIEWS.find((value) => value === params.view) ?? "all";
  const now = new Date();

  const assessments = await prisma.application.findMany({
    where: {
      userId: user.id,
      AND: [
        assessmentWhere(view, now),
        ...(q
          ? [
              {
                OR: [
                  { title: { contains: q, mode: "insensitive" as const } },
                  { assessmentType: { contains: q, mode: "insensitive" as const } },
                  { assessmentNotes: { contains: q, mode: "insensitive" as const } },
                  { company: { name: { contains: q, mode: "insensitive" as const } } },
                ],
              },
            ]
          : []),
      ],
    },
    include: { company: true },
    orderBy: [{ assessmentDeadline: "asc" }, { updatedAt: "desc" }],
  });

  return (
    <div className="space-y-8">
      <PageHeading
        title="Assessments"
        description="Tests, take-homes, and coding challenges across your applications."
      />

      <form role="search" className="flex flex-wrap items-end gap-3">
        {view !== "all" ? <input type="hidden" name="view" value={view} /> : null}
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search assessments</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Role, company, type, or notes"
          />
        </div>
        <Button type="submit">Search</Button>
        {(q || view !== "all") && (
          <Link href="/assessments" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      <div className="flex flex-wrap gap-1.5" aria-label="Filter assessments">
        {(
          [
            ["all", "All"],
            ["upcoming", "Upcoming"],
            ["overdue", "Overdue"],
            ["undated", "No deadline"],
          ] as const
        ).map(([value, label]) => (
          <Link
            key={value}
            href={assessmentsHref(q, value)}
            aria-current={view === value ? "true" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              view === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      {assessments.length === 0 ? (
        <EmptyState
          title={q || view !== "all" ? "No matching assessments" : "No assessments yet"}
          description={
            q || view !== "all"
              ? "Clear the search or filter to see other assessments."
              : "Add an assessment type, URL, or deadline on an application to track it here."
          }
          actionHref={q || view !== "all" ? "/assessments" : "/applications"}
          actionLabel={q || view !== "all" ? "Show all assessments" : "Open applications"}
        />
      ) : (
        <ul className="grid gap-4">
          {assessments.map((application) => {
            const bucket = assessmentBucket(application.assessmentDeadline, now);
            return (
              <li key={application.id} className="rounded-xl border bg-card p-4 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      <Link href={`/applications/${application.id}`} className="underline">
                        {application.title}
                      </Link>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {application.company.name} · {assessmentDisplayName(application.assessmentType)}
                      {application.assessmentDeadline
                        ? ` · ${formatUkDateTime(application.assessmentDeadline)}`
                        : ""}
                    </p>
                    {application.assessmentUrl ? (
                      <p className="mt-1 text-sm">
                        <a href={application.assessmentUrl} className="underline" target="_blank" rel="noreferrer">
                          Open assessment
                        </a>
                      </p>
                    ) : null}
                    {application.assessmentNotes ? (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                        {application.assessmentNotes}
                      </p>
                    ) : null}
                  </div>
                  <Badge variant={bucket === "overdue" ? "destructive" : "secondary"}>
                    {bucket === "undated"
                      ? "No deadline"
                      : bucket === "overdue"
                        ? "Overdue"
                        : bucket === "upcoming"
                          ? "Due today"
                          : "Scheduled"}
                  </Badge>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
