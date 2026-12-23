import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { ACTIVE_PIPELINE_STATUSES, APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatUkDate, formatUkDateTime } from "@/lib/format";
import { interviewNeedsDebrief } from "@/lib/interview-debrief";
import { londonDateKey, londonWeekday } from "@/lib/london";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SnoozeFollowUpButtons, SnoozeReminderButtons } from "@/components/today-actions";
import { computeGoalProgress, GOAL_TYPE_LABELS } from "@/lib/goals";
import { Badge } from "@/components/ui/badge";
import { assessmentDisplayName } from "@/lib/assessment";

const QUIET_DAYS = 14;
const QUIET_STATUSES = ["APPLIED", "SCREENING", "INTERVIEWING"] as const;

export default async function TodayPage() {
  const user = await requireUser();
  const now = new Date();
  const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const quietBefore = new Date(now.getTime() - QUIET_DAYS * 24 * 60 * 60 * 1000);
  const todayKey = londonDateKey(now);

  const [followUps, interviews, pastInterviews, reminders, quiet, offers, assessments, contacts, goals] =
    await Promise.all([
    prisma.application.findMany({
      where: {
        userId: user.id,
        followUpAt: { not: null },
        status: { in: ACTIVE_PIPELINE_STATUSES },
      },
      include: { company: true },
      orderBy: { followUpAt: "asc" },
    }),
    prisma.interview.findMany({
      where: {
        application: { userId: user.id },
        scheduledAt: { gte: now, lte: in48Hours },
      },
      include: { application: { include: { company: true } } },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.interview.findMany({
      where: {
        application: { userId: user.id },
        scheduledAt: { lt: now },
      },
      include: { application: { include: { company: true } } },
      orderBy: { scheduledAt: "desc" },
    }),
    prisma.reminder.findMany({
      where: { userId: user.id, done: false },
      include: { application: true },
      orderBy: { dueAt: "asc" },
    }),
    prisma.application.findMany({
      where: {
        userId: user.id,
        status: { in: [...QUIET_STATUSES] },
        updatedAt: { lt: quietBefore },
      },
      include: { company: true },
      orderBy: { updatedAt: "asc" },
    }),
    prisma.application.findMany({
      where: {
        userId: user.id,
        offerDeadline: { not: null },
        status: { in: ["OFFER", "ACCEPTED"] },
      },
      include: { company: true },
      orderBy: { offerDeadline: "asc" },
    }),
    prisma.application.findMany({
      where: {
        userId: user.id,
        assessmentDeadline: { not: null },
        status: { in: ACTIVE_PIPELINE_STATUSES },
      },
      include: { company: true },
      orderBy: { assessmentDeadline: "asc" },
    }),
    prisma.contact.findMany({
      where: { userId: user.id, nextFollowUpAt: { not: null } },
      include: { company: true },
      orderBy: { nextFollowUpAt: "asc" },
    }),
    prisma.goal.findMany({
      where: {
        userId: user.id,
        periodStart: { lte: now },
        periodEnd: { gte: now },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const goalProgress = await Promise.all(
    goals.map(async (goal) => ({
      goal,
      progress: await computeGoalProgress(user.id, goal),
    })),
  );

  const overdueFollowUps = followUps.filter((app) => app.followUpAt && app.followUpAt < now);
  const debriefs = pastInterviews.filter((interview) => interviewNeedsDebrief(interview, now));
  const dueReminders = reminders.filter(
    (reminder) => reminder.dueAt < now || londonDateKey(reminder.dueAt) === todayKey,
  );
  const dueOffers = offers.filter(
    (app) =>
      app.offerDeadline &&
      (app.offerDeadline < now || londonDateKey(app.offerDeadline) === todayKey),
  );
  const dueAssessments = assessments.filter(
    (app) =>
      app.assessmentDeadline &&
      (app.assessmentDeadline < now || londonDateKey(app.assessmentDeadline) === todayKey),
  );
  const dueContacts = contacts.filter(
    (contact) =>
      contact.nextFollowUpAt &&
      (contact.nextFollowUpAt < now || londonDateKey(contact.nextFollowUpAt) === todayKey),
  );

  const empty =
    debriefs.length === 0 &&
    overdueFollowUps.length === 0 &&
    interviews.length === 0 &&
    dueReminders.length === 0 &&
    quiet.length === 0 &&
    dueOffers.length === 0 &&
    dueAssessments.length === 0 &&
    dueContacts.length === 0;

  return (
    <div className="space-y-6">
      <PageHeading
        title="Today"
        description="Overdue follow-ups, interviews that still need a debrief, interviews in the next 48 hours, assessment and offer deadlines, contact follow-ups, reminders due today, and quiet applications."
      />

      {londonWeekday(now) === "Mon" && (
        <p className="rounded-xl border bg-card p-4 text-sm shadow-xs">
          It is Monday.{" "}
          <Link href="/review" className="underline">
            Open the weekly review
          </Link>{" "}
          for last week&apos;s applications, interviews, offers, and quiet roles.
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">This week&apos;s goals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {goalProgress.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No goal is set for this week.{" "}
              <Link href="/goals" className="underline">
                Set a goal
              </Link>
            </p>
          ) : (
            goalProgress.map(({ goal, progress }) => (
              <div key={goal.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {goal.type === "CUSTOM" ? goal.customLabel : GOAL_TYPE_LABELS[goal.type]}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatUkDate(goal.periodStart)} – {formatUkDate(goal.periodEnd)}
                  </p>
                </div>
                <Badge variant="outline">
                  {progress} / {goal.targetCount}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {empty ? (
        <EmptyState
          title="Nothing needs attention today"
          description="Follow-ups, interviews, offers, contacts, and reminders will appear here when they are due."
          actionHref="/applications"
          actionLabel="Open applications"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Debriefs to complete</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {debriefs.length === 0 && (
                <p className="text-sm text-muted-foreground">No interviews are waiting for a debrief.</p>
              )}
              {debriefs.map((interview) => (
                <p key={interview.id} className="text-sm">
                  <Link href={`/applications/${interview.applicationId}`} className="font-medium underline">
                    {interview.application.title}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {interview.application.company.name} · {formatUkDateTime(interview.scheduledAt)} ·
                    complete the debrief
                  </span>
                </p>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Overdue follow-ups</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {overdueFollowUps.length === 0 && (
                <p className="text-sm text-muted-foreground">No overdue follow-ups.</p>
              )}
              {overdueFollowUps.map((app) => (
                <div key={app.id}>
                  <p className="text-sm">
                    <Link href={`/applications/${app.id}`} className="font-medium underline">
                      {app.title}
                    </Link>
                    <span className="text-muted-foreground">
                      {" "}
                      · {app.company.name} · {app.followUpAt ? formatUkDateTime(app.followUpAt) : ""}
                    </span>
                  </p>
                  <SnoozeFollowUpButtons kind="application" id={app.id} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Interviews in the next 48 hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {interviews.length === 0 && (
                <p className="text-sm text-muted-foreground">No interviews in the next 48 hours.</p>
              )}
              {interviews.map((interview) => (
                <p key={interview.id} className="text-sm">
                  <Link
                    href={`/applications/${interview.applicationId}/prep`}
                    className="font-medium underline"
                  >
                    {interview.application.title}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {interview.application.company.name} · {formatUkDateTime(interview.scheduledAt)}
                    {interview.location ? ` · ${interview.location}` : ""}
                    {interview.interviewer ? ` · ${interview.interviewer}` : ""}
                  </span>
                  {interview.meetingUrl ? (
                    <>
                      {" "}
                      <a
                        href={interview.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        Join meeting
                      </a>
                    </>
                  ) : null}
                </p>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Offer deadlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {dueOffers.length === 0 && (
                <p className="text-sm text-muted-foreground">No offer deadlines due today.</p>
              )}
              {dueOffers.map((app) => (
                <p key={app.id} className="text-sm">
                  <Link href={`/applications/${app.id}`} className="font-medium underline">
                    {app.title}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {app.company.name} · {app.offerDeadline ? formatUkDateTime(app.offerDeadline) : ""}
                  </span>
                </p>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assessment deadlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {dueAssessments.length === 0 && (
                <p className="text-sm text-muted-foreground">No assessment deadlines due today.</p>
              )}
              {dueAssessments.map((app) => (
                <p key={app.id} className="text-sm">
                  <Link href={`/applications/${app.id}`} className="font-medium underline">
                    {app.title}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {app.company.name}
                    {app.assessmentType ? ` · ${assessmentDisplayName(app.assessmentType)}` : ""} ·{" "}
                    {app.assessmentDeadline ? formatUkDateTime(app.assessmentDeadline) : ""}
                  </span>
                </p>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact follow-ups</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {dueContacts.length === 0 && (
                <p className="text-sm text-muted-foreground">No contact follow-ups due today.</p>
              )}
              {dueContacts.map((contact) => (
                <div key={contact.id}>
                  <p className="text-sm">
                    <Link href={`/contacts/${contact.id}`} className="font-medium underline">
                      {contact.name}
                    </Link>
                    <span className="text-muted-foreground">
                      {" "}
                      · {contact.company?.name ?? "No company"} ·{" "}
                      {contact.nextFollowUpAt ? formatUkDateTime(contact.nextFollowUpAt) : ""}
                    </span>
                  </p>
                  <SnoozeFollowUpButtons kind="contact" id={contact.id} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Reminders due today</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {dueReminders.length === 0 && (
                <p className="text-sm text-muted-foreground">No reminders due today.</p>
              )}
              {dueReminders.map((reminder) => (
                <div key={reminder.id} className="space-y-2">
                  <p className="text-sm">
                    <Link href="/reminders" className="font-medium underline">
                      {reminder.title}
                    </Link>
                    <span className="text-muted-foreground"> · {formatUkDateTime(reminder.dueAt)}</span>
                  </p>
                  <SnoozeReminderButtons reminderId={reminder.id} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quiet applications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {quiet.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No applied, screening, or interviewing roles have been quiet for {QUIET_DAYS} days.
                </p>
              )}
              {quiet.map((app) => (
                <p key={app.id} className="text-sm">
                  <Link href={`/applications/${app.id}`} className="font-medium underline">
                    {app.title}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {app.company.name} · {APPLICATION_STATUS_LABELS[app.status]} · last updated{" "}
                    {formatUkDateTime(app.updatedAt)}
                  </span>
                </p>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
