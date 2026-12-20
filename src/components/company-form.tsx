"use client";

import { useActionState, useRef } from "react";
import { createCompany } from "@/app/actions/companies";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function CompanyForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await createCompany(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 border-t p-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="website">Website</Label>
        <Input id="website" name="website" type="url" placeholder="https://" />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="stack">Tech stack</Label>
        <Input
          id="stack"
          name="stack"
          placeholder="e.g. HTML, CSS, JavaScript, PHP, MySQL"
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="e.g. UK fintech, London"
        />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive md:col-span-2">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-fit md:col-span-2" disabled={pending}>
        {pending ? "Saving…" : "Save company"}
      </Button>
    </form>
  );
}
