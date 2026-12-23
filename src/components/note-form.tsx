"use client";

import { useActionState, useRef } from "react";
import { createNote } from "@/app/actions/notes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function NoteForm({
  applicationId,
  companyId,
  contactId,
}: {
  applicationId?: string;
  companyId?: string;
  contactId?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const fieldId = `note-${applicationId ?? companyId ?? contactId ?? "new"}`;
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await createNote(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="space-y-3 border-t pt-4">
      {applicationId && <input type="hidden" name="applicationId" value={applicationId} />}
      {companyId && <input type="hidden" name="companyId" value={companyId} />}
      {contactId && <input type="hidden" name="contactId" value={contactId} />}
      <div className="space-y-2">
        <Label htmlFor={fieldId}>Add note</Label>
        <Textarea id={fieldId} name="body" rows={3} required />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Saving…" : "Save note"}
      </Button>
    </form>
  );
}
