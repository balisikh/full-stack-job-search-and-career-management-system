import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { deleteReminder, toggleReminderDone } from "@/app/actions/reminders";
import { formatUkDateTime } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { ReminderForm } from "@/components/reminder-form";
import { EmptyState } from "@/components/empty-state";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function RemindersPage() {
  const user = await requireUser();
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
      <PageHeading title="Reminders" description="In-app follow-ups and tasks." />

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
            <li
              key={reminder.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs"
            >
              <div className={reminder.done ? "opacity-60 line-through" : ""}>
                <p className="font-medium">{reminder.title}</p>
                <p className="text-sm text-muted-foreground">{formatUkDateTime(reminder.dueAt)}</p>
                {reminder.application && (
                  <p className="text-xs text-muted-foreground">App: {reminder.application.title}</p>
                )}
                {reminder.contact && (
                  <p className="text-xs text-muted-foreground">Contact: {reminder.contact.name}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form action={toggleReminderDone.bind(null, reminder.id, !reminder.done)}>
                  <Button type="submit" variant="outline" size="sm">
                    {reminder.done ? "Mark open" : "Mark done"}
                  </Button>
                </form>
                <ConfirmDeleteButton
                  action={async () => {
                    "use server";
                    await deleteReminder(reminder.id);
                  }}
                  confirmMessage="Delete this reminder?"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
