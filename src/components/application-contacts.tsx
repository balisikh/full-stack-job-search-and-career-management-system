"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  linkContactToApplication,
  unlinkContactFromApplication,
} from "@/app/actions/application-contacts";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/lib/form-styles";

type Result = { error?: string; success?: boolean } | null;

export function ApplicationContacts({
  applicationId,
  linked,
  available,
}: {
  applicationId: string;
  linked: { id: string; name: string; role: string | null; email: string | null }[];
  available: { id: string; name: string; companyName: string | null }[];
}) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => linkContactToApplication(applicationId, formData),
    null,
  );

  return (
    <div className="space-y-4">
      {linked.length === 0 ? (
        <p className="text-sm text-muted-foreground">No contacts linked to this role yet.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {linked.map((contact) => (
            <li key={contact.id} className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">
                  <Link href={`/contacts/${contact.id}`} className="underline">
                    {contact.name}
                  </Link>
                </p>
                <p className="text-muted-foreground">
                  {[contact.role, contact.email].filter(Boolean).join(" · ") || "No role or email"}
                </p>
              </div>
              <form
                action={async () => {
                  await unlinkContactFromApplication(applicationId, contact.id);
                }}
              >
                <Button type="submit" variant="outline" size="sm">
                  Unlink
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {available.length > 0 && (
        <form action={formAction} className="flex flex-wrap items-end gap-2">
          <div className="min-w-56 flex-1 space-y-1.5">
            <Label htmlFor="contactId">Link a contact</Label>
            <select id="contactId" name="contactId" className={selectClass} defaultValue="" required>
              <option value="">Choose a contact</option>
              {available.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.companyName ? `${contact.name} · ${contact.companyName}` : contact.name}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Linking…" : "Link contact"}
          </Button>
        </form>
      )}
      {available.length === 0 && linked.length === 0 && (
        <p className="text-sm text-muted-foreground">
          <Link href="/contacts" className="underline">
            Add a contact
          </Link>{" "}
          first, then link them here.
        </p>
      )}
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </div>
  );
}
