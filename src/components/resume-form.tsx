"use client";

import { useActionState, useRef } from "react";
import { createResumeVersion } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function ResumeForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await createResumeVersion(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="space-y-4 border-t pt-4">
      <div className="space-y-2">
        <Label htmlFor="name">Version name</Label>
        <Input id="name" name="name" required placeholder="e.g. Full-stack — shortened" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="content">Markdown content</Label>
        <Textarea id="content" name="content" rows={10} required />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" value="true" />
        Set as active resume
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add resume version"}
      </Button>
    </form>
  );
}
