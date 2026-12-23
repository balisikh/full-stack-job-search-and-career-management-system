import { prisma } from "@/lib/db";
import { ACTIVE_PIPELINE_STATUSES } from "@/lib/constants";
import { formatUkDateTime } from "@/lib/format";
import { interviewNeedsDebrief } from "@/lib/interview-debrief";
import { londonDateKey } from "@/lib/london";

export type DigestItem = {
  kind: string;
  label: string;
  when: Date;
};

export async function buildDailyDigest(userId: string, now = new Date()) {
  const todayKey = londonDateKey(now);
  const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const [followUps, interviews, pastInterviews, reminders, offers, assessments, contacts] =
    await Promise.all([
    prisma.application.findMany({
      where: {
        userId,
        followUpAt: { not: null },
        status: { in: ACTIVE_PIPELINE_STATUSES },
      },
      include: { company: true },
    }),
    prisma.interview.findMany({
      where: {
        application: { userId },
        scheduledAt: { gte: now, lte: in48Hours },
      },
      include: { application: { include: { company: true } } },
    }),
    prisma.interview.findMany({
      where: {
        application: { userId },
        scheduledAt: { lt: now },
      },
      include: { application: { include: { company: true } } },
    }),
    prisma.reminder.findMany({
      where: { userId, done: false },
    }),
    prisma.application.findMany({
      where: {
        userId,
        offerDeadline: { not: null },
        status: { in: ["OFFER", "ACCEPTED"] },
      },
      include: { company: true },
    }),
    prisma.application.findMany({
      where: {
        userId,
        assessmentDeadline: { not: null },
        status: { in: ACTIVE_PIPELINE_STATUSES },
      },
      include: { company: true },
    }),
    prisma.contact.findMany({
      where: { userId, nextFollowUpAt: { not: null } },
      include: { company: true },
    }),
  ]);

  const due = (date: Date | null) =>
    Boolean(date && (date < now || londonDateKey(date) === todayKey));

  const items: DigestItem[] = [
    ...followUps.flatMap((app) =>
      due(app.followUpAt)
        ? [
            {
              kind: "Follow-up",
              label: `${app.title} · ${app.company.name}`,
              when: app.followUpAt!,
            },
          ]
        : [],
    ),
    ...interviews.map((interview) => ({
      kind: "Interview",
      label: `${interview.application.title} · ${interview.application.company.name}`,
      when: interview.scheduledAt,
    })),
    ...pastInterviews.flatMap((interview) =>
      interviewNeedsDebrief(interview, now)
        ? [
            {
              kind: "Debrief",
              label: `${interview.application.title} · ${interview.application.company.name}`,
              when: interview.scheduledAt,
            },
          ]
        : [],
    ),
    ...offers.flatMap((app) =>
      due(app.offerDeadline)
        ? [
            {
              kind: "Offer deadline",
              label: `${app.title} · ${app.company.name}`,
              when: app.offerDeadline!,
            },
          ]
        : [],
    ),
    ...assessments.flatMap((app) =>
      due(app.assessmentDeadline)
        ? [
            {
              kind: "Assessment deadline",
              label: `${app.assessmentType ? `${app.assessmentType} · ` : ""}${app.title} · ${app.company.name}`,
              when: app.assessmentDeadline!,
            },
          ]
        : [],
    ),
    ...contacts.flatMap((contact) =>
      due(contact.nextFollowUpAt)
        ? [
            {
              kind: "Contact follow-up",
              label: contact.company ? `${contact.name} · ${contact.company.name}` : contact.name,
              when: contact.nextFollowUpAt!,
            },
          ]
        : [],
    ),
    ...reminders.flatMap((reminder) =>
      due(reminder.dueAt)
        ? [{ kind: "Reminder", label: reminder.title, when: reminder.dueAt }]
        : [],
    ),
  ].sort((a, b) => a.when.getTime() - b.when.getTime());

  return items;
}

export function digestSubject(now = new Date()) {
  return `Career Compass digest · ${formatUkDateTime(now)}`;
}

export function digestText(items: DigestItem[]) {
  if (items.length === 0) {
    return "Nothing is due today. Open Career Compass to review your pipeline.";
  }
  return items
    .map((item) => `${item.kind}: ${item.label} · ${formatUkDateTime(item.when)}`)
    .join("\n");
}

export function digestHtml(items: DigestItem[]) {
  if (items.length === 0) {
    return "<p>Nothing is due today. Open Career Compass to review your pipeline.</p>";
  }
  const rows = items
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.kind)}</strong>: ${escapeHtml(item.label)} · ${escapeHtml(formatUkDateTime(item.when))}</li>`,
    )
    .join("");
  return `<p>Here is your UK-time digest.</p><ul>${rows}</ul>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
