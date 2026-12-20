"use client";

import { useActionState, useState, useTransition } from "react";
import { deleteContact, updateContact } from "@/app/actions/contacts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { selectClass } from "@/lib/form-styles";

type CompanyOption = { id: string; name: string };

type Contact = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
  notes: string | null;
  companyId: string | null;
  lastContactedAt: string;
  nextFollowUpAt: string;
};

type Result = { error?: string; success?: boolean } | null;

export function ContactActions({
  contact,
  companies,
}: {
  contact: Contact;
  companies: CompanyOption[];
}) {
  const [editing, setEditing] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const [state, formAction, saving] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await updateContact(contact.id, formData);
      if (result?.success) setEditing(false);
      return result;
    },
    null,
  );

  function handleDelete() {
    if (!confirm(`Delete ${contact.name}?`)) return;
    startDelete(async () => {
      const result = await deleteContact(contact.id);
      if (result?.error) setDeleteError(result.error);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-expanded={editing}
          onClick={() => setEditing((value) => !value)}
        >
          {editing ? "Cancel" : "Edit"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
          disabled={deleting}
          onClick={handleDelete}
        >
          {deleting ? "Deleting…" : "Delete"}
        </Button>
      </div>
      {deleteError && (
        <p role="alert" className="text-sm text-destructive">
          {deleteError}
        </p>
      )}
      {editing && (
        <form action={formAction} className="grid gap-3 rounded-lg border bg-muted/40 p-3 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`name-${contact.id}`}>Name</Label>
            <Input id={`name-${contact.id}`} name="name" required defaultValue={contact.name} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`company-${contact.id}`}>Company</Label>
            <select
              id={`company-${contact.id}`}
              name="companyId"
              className={selectClass}
              defaultValue={contact.companyId ?? ""}
            >
              <option value="">None</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`email-${contact.id}`}>Email</Label>
            <Input
              id={`email-${contact.id}`}
              name="email"
              type="email"
              defaultValue={contact.email ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`phone-${contact.id}`}>Phone</Label>
            <Input id={`phone-${contact.id}`} name="phone" defaultValue={contact.phone ?? ""} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`role-${contact.id}`}>Role</Label>
            <Input id={`role-${contact.id}`} name="role" defaultValue={contact.role ?? ""} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`last-${contact.id}`}>Last contacted</Label>
            <Input
              id={`last-${contact.id}`}
              name="lastContactedAt"
              type="datetime-local"
              defaultValue={contact.lastContactedAt}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`next-${contact.id}`}>Next follow-up</Label>
            <Input
              id={`next-${contact.id}`}
              name="nextFollowUpAt"
              type="datetime-local"
              defaultValue={contact.nextFollowUpAt}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor={`notes-${contact.id}`}>Notes</Label>
            <Textarea
              id={`notes-${contact.id}`}
              name="notes"
              rows={3}
              defaultValue={contact.notes ?? ""}
            />
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive md:col-span-2">
              {state.error}
            </p>
          )}
          <Button type="submit" size="sm" disabled={saving} className="w-fit">
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      )}
    </div>
  );
}
