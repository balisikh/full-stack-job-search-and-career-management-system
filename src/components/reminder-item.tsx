"use client";

import { useActionState, useState } from "react";
import { deleteReminder, toggleReminderDone, updateReminder } from "@/app/actions/reminders";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { SnoozeReminderButtons } from "@/components/today-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/lib/form-styles";

type Result = { error?: string; success?: boolean } | null;

export function ReminderItem({
  reminder,
  applications,
  contacts,
}: {
  reminder: {
    id: string;
    title: string;
    dueAtLabel: string;
    dueAtLocal: string;
    done: boolean;
    applicationId: string | null;
    contactId: string | null;
    applicationTitle: string | null;
    contactName: string | null;
  };
  applications: { id: string; title: string }[];
  contacts: { id: string; name: string }[];
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, saving] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await updateReminder(reminder.id, formData);
      if (result?.success) setEditing(false);
      return result;
    },
    null,
  );

  return (
    <li className="rounded-xl border bg-card p-4 shadow-xs">
      {editing ? (
        <form action={formAction} className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor={`title-${reminder.id}`}>Title</Label>
            <Input
              id={`title-${reminder.id}`}
              name="title"
              required
              defaultValue={reminder.title}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`due-${reminder.id}`}>Due</Label>
            <Input
              id={`due-${reminder.id}`}
              name="dueAt"
              type="datetime-local"
              required
              defaultValue={reminder.dueAtLocal}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`application-${reminder.id}`}>Application</Label>
            <select
              id={`application-${reminder.id}`}
              name="applicationId"
              className={selectClass}
              defaultValue={reminder.applicationId ?? ""}
            >
              <option value="">None</option>
              {applications.map((application) => (
                <option key={application.id} value={application.id}>
                  {application.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor={`contact-${reminder.id}`}>Contact</Label>
            <select
              id={`contact-${reminder.id}`}
              name="contactId"
              className={selectClass}
              defaultValue={reminder.contactId ?? ""}
            >
              <option value="">None</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive md:col-span-2">
              {state.error}
            </p>
          )}
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save reminder"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className={reminder.done ? "opacity-60 line-through" : ""}>
              <p className="font-medium">{reminder.title}</p>
              <p className="text-sm text-muted-foreground">{reminder.dueAtLabel}</p>
              {reminder.applicationTitle && (
                <p className="text-xs text-muted-foreground">App: {reminder.applicationTitle}</p>
              )}
              {reminder.contactName && (
                <p className="text-xs text-muted-foreground">Contact: {reminder.contactName}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <form action={toggleReminderDone.bind(null, reminder.id, !reminder.done)}>
                <Button type="submit" variant="outline" size="sm">
                  {reminder.done ? "Mark open" : "Mark done"}
                </Button>
              </form>
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
                Edit
              </Button>
              <ConfirmDeleteButton
                action={async () => {
                  await deleteReminder(reminder.id);
                }}
                confirmMessage="Delete this reminder?"
              />
            </div>
          </div>
          {!reminder.done ? (
            <SnoozeReminderButtons reminderId={reminder.id} showDone={false} />
          ) : null}
        </div>
      )}
    </li>
  );
}
