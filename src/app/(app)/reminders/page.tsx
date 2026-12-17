import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { createReminder, toggleReminderDone } from "@/app/actions/reminders";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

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
          <form action={createReminder} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueAt">Due</Label>
              <Input id="dueAt" name="dueAt" type="datetime-local" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="applicationId">Application</Label>
              <select
                id="applicationId"
                name="applicationId"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                defaultValue=""
              >
                <option value="">None</option>
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="contactId">Contact</Label>
              <select
                id="contactId"
                name="contactId"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                defaultValue=""
              >
                <option value="">None</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" className="w-fit">
              Add reminder
            </Button>
          </form>
        </CardContent>
      </Card>

      <ul className="space-y-3">
        {reminders.map((r) => (
          <li key={r.id} className="flex items-start gap-3 rounded-md border bg-background p-4">
            <form action={toggleReminderDone.bind(null, r.id, !r.done)}>
              <Button type="submit" variant="ghost" size="sm" className="px-2">
                <Checkbox checked={r.done} aria-label="Toggle done" />
              </Button>
            </form>
            <div className={r.done ? "opacity-60 line-through" : ""}>
              <p className="font-medium">{r.title}</p>
              <p className="text-sm text-muted-foreground">{r.dueAt.toLocaleString()}</p>
              {r.application && (
                <p className="text-xs text-muted-foreground">App: {r.application.title}</p>
              )}
              {r.contact && (
                <p className="text-xs text-muted-foreground">Contact: {r.contact.name}</p>
              )}
            </div>
          </li>
        ))}
        {reminders.length === 0 && (
          <p className="text-sm text-muted-foreground">No reminders yet.</p>
        )}
      </ul>
    </div>
  );
}