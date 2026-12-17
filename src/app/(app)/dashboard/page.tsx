import Link from "next/link";
import { startOfWeek, addDays } from "date-fns";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import {
  ACTIVE_PIPELINE_STATUSES,
  APPLICATION_STATUS_LABELS,
} from "@/lib/constants";
import { computeGoalProgress } from "@/lib/goals";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const user = await requireUser();
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 7);

  const [pipelineCounts, appliedThisWeek, goals, interviews, reminders, followUps] =
    await Promise.all([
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
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.interview.findMany({
        where: {
          application: { userId: user.id },
          scheduledAt: { gte: new Date() },
        },
        include: { application: { include: { company: true } } },
        orderBy: { scheduledAt: "asc" },
        take: 5,
      }),
      prisma.reminder.findMany({
        where: { userId: user.id, done: false, dueAt: { gte: new Date() } },
        orderBy: { dueAt: "asc" },
        take: 5,
      }),
      prisma.application.findMany({
        where: {
          userId: user.id,
          followUpAt: { gte: new Date() },
        },
        include: { company: true },
        orderBy: { followUpAt: "asc" },
        take: 5,
      }),
    ]);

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
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ACTIVE_PIPELINE_STATUSES.map((status) => {
          const count =
            pipelineCounts.find((row) => row.status === status)?._count._all ?? 0;
          return (
            <Card key={status}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {APPLICATION_STATUS_LABELS[status]}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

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
                  {goal.type === "CUSTOM"
                    ? goal.customLabel
                    : goal.type.replaceAll("_", " ").toLowerCase()}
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
            <CardTitle className="text-base">Upcoming interviews</CardTitle>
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
                  {i.application.company.name} · {i.scheduledAt.toLocaleString()}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reminders & follow-ups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {reminders.map((r) => (
              <p key={r.id} className="text-sm">
                {r.title} · {r.dueAt.toLocaleString()}
              </p>
            ))}
            {followUps.map((a) => (
              <p key={a.id} className="text-sm">
                Follow up:{" "}
                <Link href={`/applications/${a.id}`} className="underline">
                  {a.title}
                </Link>{" "}
                · {a.followUpAt?.toLocaleString()}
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