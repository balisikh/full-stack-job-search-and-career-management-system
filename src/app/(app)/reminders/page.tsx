import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime, toDatetimeLocal } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { ReminderForm } from "@/components/reminder-form";
import { ReminderItem } from "@/components/reminder-item";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DigestSettings } from "@/components/digest-settings";
import { buildDailyDigest } from "@/lib/digest";
import { mailConfigured } from "@/lib/mail";

export default async function RemindersPage() {
  const user = await requireUser();
  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: { emailDigestEnabled: true },
  });
  const digestItems = await buildDailyDigest(user.id);
  const [reminders, applications, contacts] = await Promise.all([
    prisma.reminder.findMany({
      where: { userId: user.id },
      include: { application: true, contact: true },
      orderBy: { dueAt: "asc" },
    }),
    prisma.application.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 50,
    }),
    prisma.contact.findMany({
      where: { userId: user.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeading title="Reminders" description="In-app follow-ups, tasks, and the daily email digest." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daily email digest</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DigestSettings
            enabled={account?.emailDigestEnabled ?? false}
            mailReady={mailConfigured()}
          />
          {digestItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing is due in today&apos;s digest.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {digestItems.map((item) => (
                <li key={`${item.kind}-${item.label}-${item.when.toISOString()}`}>
                  <span className="font-medium">{item.kind}</span> · {item.label} ·{" "}
                  {formatUkDateTime(item.when)}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New reminder</CardTitle>
        </CardHeader>
        <CardContent>
          <ReminderForm applications={applications} contacts={contacts} />
        </CardContent>
      </Card>

      {reminders.length === 0 ? (
        <EmptyState
          title="No reminders yet"
          description="Add a follow-up so due tasks appear on the dashboard."
        />
      ) : (
        <ul className="space-y-3">
          {reminders.map((reminder) => (
            <ReminderItem
              key={reminder.id}
              reminder={{
                id: reminder.id,
                title: reminder.title,
                dueAtLabel: formatUkDateTime(reminder.dueAt),
                dueAtLocal: toDatetimeLocal(reminder.dueAt),
                done: reminder.done,
                applicationId: reminder.applicationId,
                contactId: reminder.contactId,
                applicationTitle: reminder.application?.title ?? null,
                contactName: reminder.contact?.name ?? null,
              }}
              applications={applications}
              contacts={contacts}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
