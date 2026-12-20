"use client";

import { useActionState } from "react";
import { createReminder } from "@/app/actions/reminders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/lib/form-styles";

type Result = { error?: string; success?: boolean } | null;

export function ReminderForm({
  applications,
  contacts,
}: {
  applications: { id: string; title: string }[];
  contacts: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => createReminder(formData),
    null,
  );

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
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
        <select id="applicationId" name="applicationId" className={selectClass} defaultValue="">
          <option value="">None</option>
          {applications.map((application) => (
            <option key={application.id} value={application.id}>
              {application.title}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="contactId">Contact</Label>
        <select id="contactId" name="contactId" className={selectClass} defaultValue="">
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
      <Button type="submit" className="w-fit" disabled={pending}>
        {pending ? "Adding…" : "Add reminder"}
      </Button>
    </form>
  );
}
