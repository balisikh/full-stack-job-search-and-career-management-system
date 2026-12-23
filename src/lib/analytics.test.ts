import { describe, expect, it } from "vitest";
import {
  averageDaysInStage,
  funnel,
  highestStageReached,
  rates,
  salaryAnalytics,
  sourceBreakdown,
  weeklyApplied,
  type AnalyticsApplication,
} from "./analytics";

const day = (n: number) => new Date(Date.UTC(2026, 11, n, 12));

const saved: AnalyticsApplication = {
  status: "SAVED",
  createdAt: day(1),
  appliedAt: null,
  statusChanges: [],
};

const rejectedAfterApplying: AnalyticsApplication = {
  status: "REJECTED",
  createdAt: day(1),
  appliedAt: day(2),
  statusChanges: [
    { fromStatus: null, toStatus: "SAVED", changedAt: day(1) },
    { fromStatus: "SAVED", toStatus: "APPLIED", changedAt: day(2) },
    { fromStatus: "APPLIED", toStatus: "REJECTED", changedAt: day(6) },
  ],
};

const interviewing: AnalyticsApplication = {
  status: "INTERVIEWING",
  createdAt: day(3),
  appliedAt: day(4),
  statusChanges: [
    { fromStatus: "SAVED", toStatus: "APPLIED", changedAt: day(4) },
    { fromStatus: "APPLIED", toStatus: "INTERVIEWING", changedAt: day(8) },
  ],
};

const apps = [saved, rejectedAfterApplying, interviewing];

describe("analytics", () => {
  it("tracks the furthest stage an application reached", () => {
    expect(highestStageReached(saved)).toBe(0);
    expect(highestStageReached(rejectedAfterApplying)).toBe(1);
    expect(highestStageReached(interviewing)).toBe(3);
  });

  it("builds a cumulative funnel", () => {
    expect(funnel(apps).map((f) => f.count)).toEqual([3, 2, 1, 1, 0, 0]);
  });

  it("counts rejections as responses", () => {
    expect(rates(apps)).toMatchObject({
      applied: 2,
      responded: 2,
      interviewed: 1,
      offered: 0,
      responseRate: 100,
      interviewRate: 50,
      offerRate: 0,
    });
  });

  it("buckets submissions by week", () => {
    const weeks = weeklyApplied(apps, day(9), 2);
    expect(weeks.map((w) => w.count)).toEqual([2, 0]);
  });

  it("groups interview and offer rates by source", () => {
    const breakdown = sourceBreakdown([
      { ...interviewing, source: "COMPANY_SITE" },
      { ...rejectedAfterApplying, source: "LINKEDIN" },
      { ...saved, source: null },
    ]);
    expect(breakdown.map((row) => [row.label, row.interviewed, row.offered])).toEqual([
      ["Company site", 1, 0],
      ["LinkedIn", 0, 0],
      ["Not set", 0, 0],
    ]);
  });

  it("averages days spent in each stage", () => {
    const byStatus = Object.fromEntries(
      averageDaysInStage(apps).map((s) => [s.status, s]),
    );
    expect(byStatus.SAVED).toMatchObject({ averageDays: 1, samples: 2 });
    expect(byStatus.APPLIED).toMatchObject({ averageDays: 4, samples: 2 });
    expect(byStatus.REJECTED).toBeUndefined();
  });

  it("averages posting, expected, and offer salaries", () => {
    const summary = salaryAnalytics(
      [
        { salaryMin: 80000, salaryMax: 95000, salaryExpected: 90000, offerSalaryAmount: 92000 },
        { salaryNotes: "£70,000 – £85,000" },
      ],
      85000,
    );
    expect(summary.averagePosting).toBe(90000);
    expect(summary.averageExpected).toBe(90000);
    expect(summary.averageOffer).toBe(92000);
    expect(summary.meetingTarget).toBe(2);
    expect(summary.withFigures).toBe(2);
  });
});
