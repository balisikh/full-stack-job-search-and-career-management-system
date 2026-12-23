import Link from "next/link";
import { startOfWeek, addDays } from "date-fns";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import type { ApplicationStatus } from "@prisma/client";
import { Bookmark, PhoneCall, Send, Trophy, Users, type LucideIcon } from "lucide-react";
import {
  ACTIVE_PIPELINE_STATUSES,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_STYLES,
} from "@/lib/constants";
import { computeGoalProgress, GOAL_TYPE_LABELS } from "@/lib/goals";
import { formatUkDateTime } from "@/lib/format";
import { interviewNeedsDebrief } from "@/lib/interview-debrief";
import { cn } from "@/lib/utils";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

const STAT_ICONS: Partial<Record<ApplicationStatus, LucideIcon>> = {
  SAVED: Bookmark,
  APPLIED: Send,
  SCREENING: PhoneCall,
  INTERVIEWING: Users,
  OFFER: Trophy,
};

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 7);

  const [
    pipelineCounts,
    appliedThisWeek,
    goals,
    interviews,
    reminders,
    followUps,
    overdueReminders,
    overdueFollowUps,
    overdueContacts,
    pastInterviews,
  ] = await Promise.all([
      prisma.application.groupBy({
        by: ["status"],
        where: { userId: user.id, status: { in: ACTIVE_PIPELINE_STATUSES } },
        _count: { _all: true },
      }),
      prisma.application.count({
        where: {
          userId: user.id,
          appliedAt: { gte: weekStart, lt: weekEnd },
        },
      }),
      prisma.goal.findMany({
        where: {
          userId: user.id,
          periodStart: { lte: now },
          periodEnd: { gte: now },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.interview.findMany({
        where: {
          application: { userId: user.id },
          scheduledAt: { gte: now },
        },
        include: { application: { include: { company: true } } },
        orderBy: { scheduledAt: "asc" },
        take: 5,
      }),
      prisma.reminder.findMany({
        where: { userId: user.id, done: false, dueAt: { gte: now } },
        orderBy: { dueAt: "asc" },
        take: 5,
      }),
      prisma.application.findMany({
        where: {
          userId: user.id,
          followUpAt: { gte: now },
        },
        include: { company: true },
        orderBy: { followUpAt: "asc" },
        take: 5,
      }),
      prisma.reminder.findMany({
        where: { userId: user.id, done: false, dueAt: { lt: now } },
        orderBy: { dueAt: "asc" },
        take: 8,
      }),
      prisma.application.findMany({
        where: {
          userId: user.id,
          followUpAt: { lt: now },
          status: { in: ACTIVE_PIPELINE_STATUSES },
        },
        include: { company: true },
        orderBy: { followUpAt: "asc" },
        take: 8,
      }),
      prisma.contact.findMany({
        where: { userId: user.id, nextFollowUpAt: { lt: now } },
        include: { company: true },
        orderBy: { nextFollowUpAt: "asc" },
        take: 8,
      }),
      prisma.interview.findMany({
        where: {
          application: { userId: user.id },
          scheduledAt: { lt: now },
        },
        include: { application: { include: { company: true } } },
        orderBy: { scheduledAt: "desc" },
      }),
    ]);
  const overdueDebriefs = pastInterviews.filter((interview) => interviewNeedsDebrief(interview, now));
  const overdueCount =
    overdueDebriefs.length +
    overdueFollowUps.length +
    overdueContacts.length +
    overdueReminders.length;

  const goalProgress = await Promise.all(
    goals.map(async (goal) => ({
      goal,
      progress: await computeGoalProgress(user.id, goal),
    })),
  );

  return (
    <div>
      <PageHeading
        title="Dashboard"
        description="Pipeline health, goals, and what’s due next."
        actions={
          <Link href="/jobs" className={cn(buttonVariants({ variant: "default" }))}>
            Browse web jobs
          </Link>
        }
      />

      <ul className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {ACTIVE_PIPELINE_STATUSES.map((status) => {
          const count =
            pipelineCounts.find((row) => row.status === status)?._count._all ?? 0;
          const Icon = STAT_ICONS[status] ?? Bookmark;
          const styles = APPLICATION_STATUS_STYLES[status];
          return (
            <li key={status}>
              <Link
                href={`/applications?status=${status}`}
                className={cn(
                  "flex h-full flex-col gap-3 rounded-xl border border-l-4 bg-card p-4 shadow-xs transition-shadow hover:shadow-md",
                  styles.accent,
                )}
              >
                <span className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                  {APPLICATION_STATUS_LABELS[status]}
                  <span
                    aria-hidden="true"
                    className={cn("flex size-8 items-center justify-center rounded-lg", styles.badge)}
                  >
                    <Icon className="size-4" />
                  </span>
                </span>
                <span className="text-4xl font-bold tracking-tight tabular-nums">{count}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">This week</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{appliedThisWeek}</p>
            <p className="text-sm text-muted-foreground">applications submitted</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Goals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {goalProgress.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No goals yet.{" "}
                <Link href="/goals" className="underline">
                  Set one
                </Link>
              </p>
            )}
            {goalProgress.map(({ goal, progress }) => (
              <div key={goal.id} className="flex items-center justify-between text-sm">
                <span>
                  {goal.type === "CUSTOM" ? goal.customLabel : GOAL_TYPE_LABELS[goal.type]}
                </span>
                <Badge variant="outline">
                  {progress} / {goal.targetCount}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <Link href="/interviews" className="hover:underline">
                Upcoming interviews
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {interviews.length === 0 && (
              <p className="text-sm text-muted-foreground">None scheduled.</p>
            )}
            {interviews.map((i) => (
              <div key={i.id} className="text-sm">
                <Link href={`/applications/${i.applicationId}`} className="font-medium underline">
                  {i.application.title}
                </Link>
                <p className="text-muted-foreground">
                  {i.application.company.name} · {formatUkDateTime(i.scheduledAt)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Overdue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {overdueCount === 0 && (
              <p className="text-sm text-muted-foreground">Nothing overdue.</p>
            )}
            {overdueDebriefs.map((interview) => (
              <p key={interview.id} className="text-sm">
                Debrief:{" "}
                <Link href={`/applications/${interview.applicationId}`} className="underline">
                  {interview.application.title}
                </Link>{" "}
                · {interview.application.company.name} · {formatUkDateTime(interview.scheduledAt)}
              </p>
            ))}
            {overdueFollowUps.map((application) => (
              <p key={application.id} className="text-sm">
                Follow up:{" "}
                <Link href={`/applications/${application.id}`} className="underline">
                  {application.title}
                </Link>{" "}
                · {application.company.name} ·{" "}
                {application.followUpAt ? formatUkDateTime(application.followUpAt) : ""}
              </p>
            ))}
            {overdueContacts.map((contact) => (
              <p key={contact.id} className="text-sm">
                Contact:{" "}
                <Link href={`/contacts/${contact.id}`} className="underline">
                  {contact.name}
                </Link>
                {contact.company ? ` · ${contact.company.name}` : ""} ·{" "}
                {contact.nextFollowUpAt ? formatUkDateTime(contact.nextFollowUpAt) : ""}
              </p>
            ))}
            {overdueReminders.map((reminder) => (
              <p key={reminder.id} className="text-sm">
                <Link href="/reminders" className="underline">
                  {reminder.title}
                </Link>{" "}
                · {formatUkDateTime(reminder.dueAt)}
              </p>
            ))}
            {overdueCount > 0 && (
              <p className="text-sm">
                <Link href="/today" className="underline">
                  Open Today
                </Link>
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reminders & follow-ups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {reminders.map((r) => (
              <p key={r.id} className="text-sm">
                <Link href="/reminders" className="underline">
                  {r.title}
                </Link>{" "}
                · {formatUkDateTime(r.dueAt)}
              </p>
            ))}
            {followUps.map((a) => (
              <p key={a.id} className="text-sm">
                Follow up:{" "}
                <Link href={`/applications/${a.id}`} className="underline">
                  {a.title}
                </Link>{" "}
                · {a.followUpAt ? formatUkDateTime(a.followUpAt) : ""}
              </p>
            ))}
            {reminders.length === 0 && followUps.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing due soon.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}