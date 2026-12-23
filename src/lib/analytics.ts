import type { ApplicationSource, ApplicationStatus } from "@prisma/client";
import { startOfWeek, subWeeks } from "date-fns";
import { APPLICATION_SOURCE_LABELS, APPLICATION_SOURCES } from "@/lib/application-source";
import { resolvedSalaryFigures } from "@/lib/salary";

export type AnalyticsApplication = {
  status: ApplicationStatus;
  createdAt: Date;
  appliedAt: Date | null;
  source?: ApplicationSource | null;
  statusChanges: {
    fromStatus: ApplicationStatus | null;
    toStatus: ApplicationStatus;
    changedAt: Date;
  }[];
};

export const FUNNEL_STAGES = [
  "SAVED",
  "APPLIED",
  "SCREENING",
  "INTERVIEWING",
  "OFFER",
  "ACCEPTED",
] as const satisfies readonly ApplicationStatus[];

const RANK = new Map<ApplicationStatus, number>(FUNNEL_STAGES.map((s, i) => [s, i]));
const DAY_MS = 86_400_000;

export function highestStageReached(app: AnalyticsApplication): number {
  const seen = [app.status, ...app.statusChanges.flatMap((c) => [c.fromStatus, c.toStatus])];
  let highest = app.appliedAt ? RANK.get("APPLIED")! : 0;
  for (const status of seen) {
    const rank = status ? RANK.get(status) : undefined;
    if (rank !== undefined && rank > highest) highest = rank;
  }
  return highest;
}

function wasRejected(app: AnalyticsApplication): boolean {
  return app.status === "REJECTED" || app.statusChanges.some((c) => c.toStatus === "REJECTED");
}

export function funnel(apps: AnalyticsApplication[]) {
  const highest = apps.map(highestStageReached);
  return FUNNEL_STAGES.map((status, rank) => ({
    status,
    count: highest.filter((h) => h >= rank).length,
  }));
}

const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 100);

export function rates(apps: AnalyticsApplication[]) {
  const applied = apps.filter((a) => highestStageReached(a) >= 1);
  const responded = applied.filter((a) => highestStageReached(a) >= 2 || wasRejected(a)).length;
  const interviewed = applied.filter((a) => highestStageReached(a) >= 3).length;
  const offered = applied.filter((a) => highestStageReached(a) >= 4).length;

  return {
    applied: applied.length,
    responded,
    interviewed,
    offered,
    responseRate: percent(responded, applied.length),
    interviewRate: percent(interviewed, applied.length),
    offerRate: percent(offered, applied.length),
  };
}

export function weeklyApplied(apps: AnalyticsApplication[], now: Date, weeks = 12) {
  const thisWeek = startOfWeek(now, { weekStartsOn: 1 });
  const buckets = Array.from({ length: weeks }, (_, i) => ({
    weekStart: subWeeks(thisWeek, weeks - 1 - i),
    count: 0,
  }));
  for (const app of apps) {
    if (!app.appliedAt) continue;
    const week = startOfWeek(app.appliedAt, { weekStartsOn: 1 }).getTime();
    const bucket = buckets.find((b) => b.weekStart.getTime() === week);
    if (bucket) bucket.count += 1;
  }
  return buckets;
}

export function sourceBreakdown(apps: AnalyticsApplication[]) {
  const groups = new Map<string, AnalyticsApplication[]>();
  for (const app of apps) {
    const key = app.source ?? "NOT_SET";
    groups.set(key, [...(groups.get(key) ?? []), app]);
  }

  return [...groups.entries()]
    .map(([source, grouped]) => {
      const summary = rates(grouped);
      return {
        source,
        label:
          source === "NOT_SET" || !APPLICATION_SOURCES.includes(source as (typeof APPLICATION_SOURCES)[number])
            ? "Not set"
            : APPLICATION_SOURCE_LABELS[source as (typeof APPLICATION_SOURCES)[number]],
        total: grouped.length,
        applied: summary.applied,
        interviewed: summary.interviewed,
        offered: summary.offered,
        interviewRate: summary.interviewRate,
        offerRate: summary.offerRate,
      };
    })
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
}

export type AnalyticsSalaryApplication = {
  salaryNotes?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryExpected?: number | null;
  offerSalary?: string | null;
  offerSalaryAmount?: number | null;
};

function average(values: number[]) {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function salaryAnalytics(apps: AnalyticsSalaryApplication[], targetSalary: number | null) {
  const figures = apps.map((app) => resolvedSalaryFigures(app));
  const posting = figures
    .map((item) => item.max ?? item.min)
    .filter((value): value is number => value != null);
  const expected = figures
    .map((item) => item.expected)
    .filter((value): value is number => value != null);
  const offered = figures
    .map((item) => item.offered)
    .filter((value): value is number => value != null);
  const withFigures = figures.filter(
    (item) => item.min != null || item.max != null || item.expected != null || item.offered != null,
  ).length;
  const meetingTarget =
    targetSalary == null
      ? null
      : figures.filter((item) => {
          const comparison = item.offered ?? item.max ?? item.expected ?? item.min;
          return comparison != null && comparison >= targetSalary;
        }).length;

  return {
    withFigures,
    averagePosting: average(posting),
    averageExpected: average(expected),
    averageOffer: average(offered),
    meetingTarget,
  };
}

export function averageDaysInStage(apps: AnalyticsApplication[]) {
  const totals = new Map<ApplicationStatus, { days: number; samples: number }>();

  for (const app of apps) {
    const changes = [...app.statusChanges].sort(
      (a, b) => a.changedAt.getTime() - b.changedAt.getTime(),
    );
    if (changes.length === 0) continue;

    const timeline: { status: ApplicationStatus; at: Date }[] = [];
    if (changes[0].fromStatus) {
      timeline.push({ status: changes[0].fromStatus, at: app.createdAt });
    }
    for (const change of changes) {
      timeline.push({ status: change.toStatus, at: change.changedAt });
    }

    for (let i = 0; i < timeline.length - 1; i++) {
      const { status, at } = timeline[i];
      const days = (timeline[i + 1].at.getTime() - at.getTime()) / DAY_MS;
      const entry = totals.get(status) ?? { days: 0, samples: 0 };
      entry.days += Math.max(days, 0);
      entry.samples += 1;
      totals.set(status, entry);
    }
  }

  return [...totals.entries()].map(([status, { days, samples }]) => ({
    status,
    averageDays: days / samples,
    samples,
  }));
}
