import { format } from "date-fns";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import {
  averageDaysInStage,
  funnel,
  rates,
  salaryAnalytics,
  sourceBreakdown,
  weeklyApplied,
} from "@/lib/analytics";
import { formatGbp } from "@/lib/salary";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_STYLES,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { PageHeading } from "@/components/page-heading";

function Panel({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-xs", className)}>
      <h2 className="font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function AnalyticsPage() {
  const user = await requireUser();
  const [applications, profile] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user.id },
      select: {
        status: true,
        createdAt: true,
        appliedAt: true,
        source: true,
        rejectionReason: true,
        salaryNotes: true,
        salaryMin: true,
        salaryMax: true,
        salaryExpected: true,
        offerSalary: true,
        offerSalaryAmount: true,
        statusChanges: { select: { fromStatus: true, toStatus: true, changedAt: true } },
      },
    }),
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: { targetSalary: true },
    }),
  ]);

  const now = new Date();
  const summary = rates(applications);
  const stages = funnel(applications);
  const weeks = weeklyApplied(applications, now);
  const durations = averageDaysInStage(applications).sort(
    (a, b) => APPLICATION_STATUSES.indexOf(a.status) - APPLICATION_STATUSES.indexOf(b.status),
  );
  const maxWeek = Math.max(1, ...weeks.map((w) => w.count));
  const funnelTop = Math.max(1, stages[0].count);
  const statusCounts = APPLICATION_STATUSES.map((status) => ({
    status,
    count: applications.filter((a) => a.status === status).length,
  })).filter((s) => s.count > 0);
  const sources = sourceBreakdown(applications);
  const salaries = salaryAnalytics(applications, profile?.targetSalary ?? null);
  const rejectionCounts = applications
    .filter((app) => app.status === "REJECTED" || app.rejectionReason)
    .reduce<Record<string, number>>((counts, app) => {
      const reason = app.rejectionReason?.trim() || "Not recorded";
      counts[reason] = (counts[reason] ?? 0) + 1;
      return counts;
    }, {});

  const kpis = [
    { label: "Applications submitted", value: String(summary.applied), detail: `${applications.length} tracked in total` },
    { label: "Response rate", value: `${summary.responseRate}%`, detail: `${summary.responded} heard back (incl. rejections)` },
    { label: "Interview rate", value: `${summary.interviewRate}%`, detail: `${summary.interviewed} reached interviews` },
    { label: "Offer rate", value: `${summary.offerRate}%`, detail: `${summary.offered} offers` },
  ];

  return (
    <div className="space-y-6">
      <PageHeading
        title="Analytics"
        description="How your job search is performing over time."
      />

      {applications.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Add some applications to see your analytics.
        </p>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpis.map((k) => (
              <li key={k.label} className="rounded-xl border bg-card p-4 shadow-xs">
                <p className="text-sm font-medium text-muted-foreground">{k.label}</p>
                <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums">{k.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{k.detail}</p>
              </li>
            ))}
          </ul>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel
              title="Applications per week"
              description="Submitted applications over the last 12 weeks."
              className="lg:col-span-2"
            >
              <div className="flex h-48 items-end gap-1.5 sm:gap-3" aria-hidden="true">
                {weeks.map((w) => (
                  <div key={w.weekStart.toISOString()} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-xs font-medium tabular-nums">{w.count || ""}</span>
                    <div
                      className="w-full rounded-t-md bg-primary/85"
                      style={{ height: `${(w.count / maxWeek) * 100}%`, minHeight: w.count ? 4 : 1 }}
                    />
                    <span className="text-[10px] whitespace-nowrap text-muted-foreground sm:text-xs">
                      {format(w.weekStart, "d MMM")}
                    </span>
                  </div>
                ))}
              </div>
              <table className="sr-only">
                <caption>Applications submitted per week</caption>
                <tbody>
                  {weeks.map((w) => (
                    <tr key={w.weekStart.toISOString()}>
                      <th scope="row">Week of {format(w.weekStart, "d MMMM yyyy")}</th>
                      <td>{w.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>

            <Panel
              title="Salary figures"
              description="Averages from posting ranges, expected pay, and offers."
              className="lg:col-span-2"
            >
              {salaries.withFigures === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Add salary figures on applications to see pay averages.
                </p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <li className="rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Average posting</p>
                    <p className="text-2xl font-bold tabular-nums">{formatGbp(salaries.averagePosting)}</p>
                  </li>
                  <li className="rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Average expected</p>
                    <p className="text-2xl font-bold tabular-nums">{formatGbp(salaries.averageExpected)}</p>
                  </li>
                  <li className="rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Average offer</p>
                    <p className="text-2xl font-bold tabular-nums">{formatGbp(salaries.averageOffer)}</p>
                  </li>
                  <li className="rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Meet target</p>
                    <p className="text-2xl font-bold tabular-nums">
                      {salaries.meetingTarget == null
                        ? "—"
                        : `${salaries.meetingTarget} / ${salaries.withFigures}`}
                    </p>
                  </li>
                </ul>
              )}
            </Panel>

            <Panel title="Pipeline funnel" description="How many applications reached each stage.">
              <ul className="space-y-3">
                {stages.map((s) => (
                  <li key={s.status}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{APPLICATION_STATUS_LABELS[s.status]}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {s.count} · {Math.round((s.count / funnelTop) * 100)}%
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn("h-full rounded-full", APPLICATION_STATUS_STYLES[s.status].dot)}
                        style={{ width: `${(s.count / funnelTop) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Current status" description="Where every application stands today.">
              <div className="flex h-4 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                {statusCounts.map((s) => (
                  <div
                    key={s.status}
                    className={APPLICATION_STATUS_STYLES[s.status].dot}
                    style={{ width: `${(s.count / applications.length) * 100}%` }}
                  />
                ))}
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {statusCounts.map((s) => (
                  <li key={s.status} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn("size-2.5 rounded-full", APPLICATION_STATUS_STYLES[s.status].dot)}
                    />
                    {APPLICATION_STATUS_LABELS[s.status]}
                    <span className="ml-auto tabular-nums text-muted-foreground">{s.count}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel
              title="Sources"
              description="Which sources led to interviews and offers."
            >
              <ul className="space-y-3 text-sm">
                {sources.map((row) => (
                  <li key={row.source} className="flex flex-wrap items-baseline justify-between gap-2">
                    <span>{row.label}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {row.total} tracked · {row.interviewed} interviewed · {row.offered} offers
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Rejection reasons" description="Why closed roles ended.">
              {Object.keys(rejectionCounts).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Move a role to Rejected and record a reason to see this picture.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {Object.entries(rejectionCounts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([reason, count]) => (
                      <li key={reason} className="flex justify-between gap-3">
                        <span>{reason}</span>
                        <span className="tabular-nums text-muted-foreground">{count}</span>
                      </li>
                    ))}
                </ul>
              )}
            </Panel>

            <Panel
              title="Average time in each stage"
              description="Based on completed stage moves; stages still in progress aren't counted."
              className="lg:col-span-2"
            >
              {durations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Move applications between stages to start building this picture.
                </p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {durations.map((d) => (
                    <li
                      key={d.status}
                      className={cn("rounded-lg border border-l-4 p-3", APPLICATION_STATUS_STYLES[d.status].accent)}
                    >
                      <p className="text-sm text-muted-foreground">{APPLICATION_STATUS_LABELS[d.status]}</p>
                      <p className="text-2xl font-bold tabular-nums">
                        {d.averageDays < 1 ? "<1" : d.averageDays.toFixed(1)}{" "}
                        <span className="text-sm font-normal text-muted-foreground">days</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        from {d.samples} move{d.samples === 1 ? "" : "s"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
