import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { toIcs } from "@/lib/ics";

export async function GET() {
  const user = await requireUser();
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

  const ics = toIcs([
    ...interviews.map((interview) => ({
      uid: `interview-${interview.id}@career-compass`,
      start: interview.scheduledAt,
      summary: `Interview: ${interview.application.title} · ${interview.application.company.name}`,
      description: [interview.type, interview.interviewer, interview.meetingUrl]
        .filter(Boolean)
        .join(" · ") || undefined,
      location: interview.location ?? interview.meetingUrl ?? undefined,
    })),
    ...followUps.flatMap((app) =>
      app.followUpAt
        ? [
            {
              uid: `followup-${app.id}@career-compass`,
              start: app.followUpAt,
              summary: `Follow-up: ${app.title} · ${app.company.name}`,
            },
          ]
        : [],
    ),
    ...reminders.map((reminder) => ({
      uid: `reminder-${reminder.id}@career-compass`,
      start: reminder.dueAt,
      summary: reminder.title,
    })),
    ...offers.flatMap((app) =>
      app.offerDeadline
        ? [
            {
              uid: `offer-${app.id}@career-compass`,
              start: app.offerDeadline,
              summary: `Offer deadline: ${app.title} · ${app.company.name}`,
            },
          ]
        : [],
    ),
    ...assessments.flatMap((app) =>
      app.assessmentDeadline
        ? [
            {
              uid: `assessment-${app.id}@career-compass`,
              start: app.assessmentDeadline,
              summary: `${app.assessmentType?.trim() || "Assessment"} deadline: ${app.title} · ${app.company.name}`,
            },
          ]
        : [],
    ),
    ...contacts.flatMap((contact) =>
      contact.nextFollowUpAt
        ? [
            {
              uid: `contact-${contact.id}@career-compass`,
              start: contact.nextFollowUpAt,
              summary: `Contact follow-up: ${contact.name}`,
              description: contact.company?.name,
            },
          ]
        : [],
    ),
  ]);

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="career-compass-calendar.ics"',
    },
  });
}
