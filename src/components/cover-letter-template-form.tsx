"use client";

import { useActionState, useRef } from "react";
import { createCoverLetterTemplate } from "@/app/actions/templates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function CoverLetterTemplateForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await createCoverLetterTemplate(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="space-y-3 border-t pt-4">
      <div className="space-y-2">
        <Label htmlFor="template-name">Template name</Label>
        <Input id="template-name" name="name" required placeholder="e.g. UK product engineer" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="template-body">Cover letter</Label>
        <Textarea id="template-body" name="body" rows={8} required />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Saving…" : "Save template"}
      </Button>
    </form>
  );
}
