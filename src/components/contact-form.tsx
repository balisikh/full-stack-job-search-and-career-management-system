"use client";

import { useActionState } from "react";
import { createContact } from "@/app/actions/contacts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { selectClass } from "@/lib/form-styles";

type Result = { error?: string; success?: boolean } | null;

export function ContactForm({
  companies,
  defaultCompanyId = "",
}: {
  companies: { id: string; name: string }[];
  defaultCompanyId?: string;
}) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => createContact(formData),
    null,
  );

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="companyId">Company</Label>
        <select id="companyId" name="companyId" className={selectClass} defaultValue={defaultCompanyId}>
          <option value="">None</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Input id="role" name="role" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lastContactedAt">Last contacted</Label>
        <Input id="lastContactedAt" name="lastContactedAt" type="datetime-local" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="nextFollowUpAt">Next follow-up</Label>
        <Input id="nextFollowUpAt" name="nextFollowUpAt" type="datetime-local" />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={3} />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive md:col-span-2">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-fit" disabled={pending}>
        {pending ? "Saving…" : "Save contact"}
      </Button>
    </form>
  );
}
