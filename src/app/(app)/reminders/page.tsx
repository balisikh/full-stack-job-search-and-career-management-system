import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime, toDatetimeLocal } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { ReminderForm } from "@/components/reminder-form";
import { ReminderItem } from "@/components/reminder-item";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DigestSettings } from "@/components/digest-settings";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildDailyDigest } from "@/lib/digest";
import { mailConfigured } from "@/lib/mail";
import { cn } from "@/lib/utils";

const STATUSES = ["all", "open", "done"] as const;
type ReminderStatus = (typeof STATUSES)[number];

function remindersHref(q: string, status: ReminderStatus) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `/reminders?${query}` : "/reminders";
}

export default async function RemindersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status = STATUSES.find((value) => value === params.status) ?? "all";
  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: { emailDigestEnabled: true },
  });
  const digestItems = await buildDailyDigest(user.id);
  const [reminders, applications, contacts] = await Promise.all([
    prisma.reminder.findMany({
      where: {
        userId: user.id,
        ...(status === "open" ? { done: false } : {}),
        ...(status === "done" ? { done: true } : {}),
        ...(q && {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { application: { title: { contains: q, mode: "insensitive" } } },
            { contact: { name: { contains: q, mode: "insensitive" } } },
          ],
        }),
      },
      include: { application: true, contact: true },
      orderBy: { dueAt: "asc" },
    }),
    prisma.application.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true },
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

      <form role="search" className="flex flex-wrap items-end gap-3">
        {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search reminders</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Title, application, or contact"
          />
        </div>
        <Button type="submit">Search</Button>
        {(q || status !== "all") && (
          <Link href="/reminders" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      <div className="flex flex-wrap gap-1.5" aria-label="Filter reminders">
        {(
          [
            ["all", "All"],
            ["open", "Open"],
            ["done", "Done"],
          ] as const
        ).map(([value, label]) => (
          <Link
            key={value}
            href={remindersHref(q, value)}
            aria-current={status === value ? "true" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              status === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      {reminders.length === 0 ? (
        <EmptyState
          title={q || status !== "all" ? "No matching reminders" : "No reminders yet"}
          description={
            q || status !== "all"
              ? "Clear the search or filter to see other reminders."
              : "Add a follow-up so due tasks appear on the dashboard."
          }
          actionHref={q || status !== "all" ? "/reminders" : undefined}
          actionLabel={q || status !== "all" ? "Show all reminders" : undefined}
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
