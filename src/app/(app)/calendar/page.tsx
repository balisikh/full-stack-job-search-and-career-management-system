import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime } from "@/lib/format";
import {
  addDaysToKey,
  addMonthsToKey,
  formatLondonDay,
  formatLondonDayNumber,
  formatLondonMonth,
  londonDateKey,
  monthGridKeys,
  monthStartFromParam,
  startOfLondonWeek,
  weekKeys,
} from "@/lib/london";
import { PageHeading } from "@/components/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CalendarEvent = {
  id: string;
  dateKey: string;
  when: Date;
  label: string;
  href: string;
  kind: string;
};

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; view?: string; month?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const monthView = params.view === "month";
  const weekStart =
    params.week && /^\d{4}-\d{2}-\d{2}$/.test(params.week)
      ? params.week
      : startOfLondonWeek();
  const monthStart = monthStartFromParam(params.month);
  const days = monthView ? monthGridKeys(monthStart) : weekKeys(weekStart);
  const rangeStart = days[0] ?? weekStart;
  const rangeEnd = days[days.length - 1] ?? addDaysToKey(weekStart, 6);
  const monthKey = monthStart.slice(0, 7);

  const [interviews, followUps, reminders, offers, assessments, contacts] = await Promise.all([
    prisma.interview.findMany({
      where: { application: { userId: user.id } },
      include: { application: { include: { company: true } } },
    }),
    prisma.application.findMany({
      where: { userId: user.id, followUpAt: { not: null } },
      include: { company: true },
    }),
    prisma.reminder.findMany({
      where: { userId: user.id, done: false },
    }),
    prisma.application.findMany({
      where: { userId: user.id, offerDeadline: { not: null } },
      include: { company: true },
    }),
    prisma.application.findMany({
      where: { userId: user.id, assessmentDeadline: { not: null } },
      include: { company: true },
    }),
    prisma.contact.findMany({
      where: { userId: user.id, nextFollowUpAt: { not: null } },
      include: { company: true },
    }),
  ]);

  const events: CalendarEvent[] = [
    ...interviews.map((interview) => ({
      id: `interview-${interview.id}`,
      dateKey: londonDateKey(interview.scheduledAt),
      when: interview.scheduledAt,
      label: [
        `${interview.application.title} · ${interview.application.company.name}`,
        interview.location,
        interview.interviewer,
      ]
        .filter(Boolean)
        .join(" · "),
      href: `/applications/${interview.applicationId}/prep`,
      kind: "Interview",
    })),
    ...followUps.flatMap((app) =>
      app.followUpAt
        ? [
            {
              id: `followup-${app.id}`,
              dateKey: londonDateKey(app.followUpAt),
              when: app.followUpAt,
              label: `${app.title} · ${app.company.name}`,
              href: `/applications/${app.id}`,
              kind: "Follow-up",
            },
          ]
        : [],
    ),
    ...reminders.map((reminder) => ({
      id: `reminder-${reminder.id}`,
      dateKey: londonDateKey(reminder.dueAt),
      when: reminder.dueAt,
      label: reminder.title,
      href: "/reminders",
      kind: "Reminder",
    })),
    ...offers.flatMap((app) =>
      app.offerDeadline
        ? [
            {
              id: `offer-${app.id}`,
              dateKey: londonDateKey(app.offerDeadline),
              when: app.offerDeadline,
              label: `${app.title} · ${app.company.name}`,
              href: `/applications/${app.id}`,
              kind: "Offer deadline",
            },
          ]
        : [],
    ),
    ...assessments.flatMap((app) =>
      app.assessmentDeadline
        ? [
            {
              id: `assessment-${app.id}`,
              dateKey: londonDateKey(app.assessmentDeadline),
              when: app.assessmentDeadline,
              label: `${app.assessmentType ? `${app.assessmentType} · ` : ""}${app.title} · ${app.company.name}`,
              href: `/applications/${app.id}`,
              kind: "Assessment deadline",
            },
          ]
        : [],
    ),
    ...contacts.flatMap((contact) =>
      contact.nextFollowUpAt
        ? [
            {
              id: `contact-${contact.id}`,
              dateKey: londonDateKey(contact.nextFollowUpAt),
              when: contact.nextFollowUpAt,
              label: contact.company ? `${contact.name} · ${contact.company.name}` : contact.name,
              href: `/contacts/${contact.id}`,
              kind: "Contact follow-up",
            },
          ]
        : [],
    ),
  ].filter((event) => event.dateKey >= rangeStart && event.dateKey <= rangeEnd);

  return (
    <div className="space-y-6">
      <PageHeading
        title="Calendar"
        description="Interviews, follow-ups, assessment and offer deadlines, contact follow-ups, and reminders in UK time."
        actions={
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/calendar/export"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Download calendar
            </a>
            {monthView ? (
              <>
                <Link
                  href={`/calendar?view=month&month=${addMonthsToKey(monthStart, -1).slice(0, 7)}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Previous month
                </Link>
                <Link
                  href="/calendar?view=month"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  This month
                </Link>
                <Link
                  href={`/calendar?view=month&month=${addMonthsToKey(monthStart, 1).slice(0, 7)}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Next month
                </Link>
                <Link href="/calendar" className={cn(buttonVariants({ variant: "outline" }))}>
                  Week view
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={`/calendar?week=${addDaysToKey(weekStart, -7)}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Previous week
                </Link>
                <Link href="/calendar" className={cn(buttonVariants({ variant: "outline" }))}>
                  This week
                </Link>
                <Link
                  href={`/calendar?week=${addDaysToKey(weekStart, 7)}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Next week
                </Link>
                <Link
                  href="/calendar?view=month"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Month view
                </Link>
              </>
            )}
          </div>
        }
      />

      {monthView ? (
        <p className="text-sm font-medium">{formatLondonMonth(monthStart)}</p>
      ) : null}

      <div
        className={
          monthView
            ? "grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
            : "grid gap-3 md:grid-cols-2 xl:grid-cols-7"
        }
      >
        {days.map((day) => {
          const dayEvents = events
            .filter((event) => event.dateKey === day)
            .sort((a, b) => a.when.getTime() - b.when.getTime());
          const outsideMonth = monthView && !day.startsWith(monthKey);
          return (
            <section
              key={day}
              className={cn(
                "rounded-xl border bg-card p-3 shadow-xs",
                outsideMonth && "opacity-60",
              )}
            >
              <h2 className="text-sm font-semibold">
                {monthView ? formatLondonDayNumber(day) : formatLondonDay(day)}
              </h2>
              {monthView ? (
                <p className="text-xs text-muted-foreground">{formatLondonDay(day)}</p>
              ) : null}
              <ul className="mt-3 space-y-2">
                {dayEvents.length === 0 && (
                  <li className="text-xs text-muted-foreground">No events</li>
                )}
                {dayEvents.map((event) => (
                  <li key={event.id} className="text-xs">
                    <p className="font-medium text-muted-foreground">{event.kind}</p>
                    <Link href={event.href} className="underline">
                      {event.label}
                    </Link>
                    <p className="text-muted-foreground">{formatUkDateTime(event.when)}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
