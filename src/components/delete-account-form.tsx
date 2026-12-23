"use client";

import { useActionState } from "react";
import { deleteAccount } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Result = { error?: string; success?: boolean } | null;

export function DeleteAccountForm() {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      if (!confirm("Delete this Career Compass account and all of its data?")) {
        return { error: "Account deletion cancelled." };
      }
      return deleteAccount(formData);
    },
    null,
  );

  return (
    <form action={formAction} className="grid max-w-md gap-4">
      <p className="text-sm text-muted-foreground">
        This permanently deletes your profile, applications, contacts, companies, files, and
        reminders.
      </p>
      <div className="space-y-2">
        <Label htmlFor="delete-email">Confirm email</Label>
        <Input id="delete-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="delete-password">Password</Label>
        <Input
          id="delete-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" variant="destructive" className="w-fit" disabled={pending}>
        {pending ? "Deleting…" : "Delete account"}
      </Button>
    </form>
  );
}
