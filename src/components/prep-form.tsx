"use client";

import { useActionState } from "react";
import { savePrepNotes } from "@/app/actions/prep";
import { PREP_PROMPTS } from "@/lib/prep";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function PrepForm({
  applicationId,
  answers,
}: {
  applicationId: string;
  answers: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => savePrepNotes(applicationId, formData),
    null,
  );

  return (
    <form action={formAction} className="space-y-4">
      {PREP_PROMPTS.map((prompt) => (
        <div key={prompt.key} className="space-y-2">
          <Label htmlFor={prompt.key}>{prompt.label}</Label>
          <p className="text-xs text-muted-foreground">{prompt.hint}</p>
          <Textarea
            id={prompt.key}
            name={prompt.key}
            rows={4}
            defaultValue={answers[prompt.key] ?? ""}
          />
        </div>
      ))}
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state?.success && <p className="text-sm text-muted-foreground">Prep notes saved.</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save prep notes"}
      </Button>
    </form>
  );
}
