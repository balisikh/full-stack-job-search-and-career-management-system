"use client";

import { useActionState, useState } from "react";
import {
  deleteCoverLetterTemplate,
  updateCoverLetterTemplate,
} from "@/app/actions/templates";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function CoverLetterTemplateItem({
  template,
}: {
  template: { id: string; name: string; body: string };
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, saving] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await updateCoverLetterTemplate(template.id, formData);
      if (result?.success) setEditing(false);
      return result;
    },
    null,
  );

  return (
    <li className="rounded-lg border p-3">
      {editing ? (
        <form action={formAction} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`template-name-${template.id}`}>Template name</Label>
            <Input
              id={`template-name-${template.id}`}
              name="name"
              required
              defaultValue={template.name}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`template-body-${template.id}`}>Cover letter</Label>
            <Textarea
              id={`template-body-${template.id}`}
              name="body"
              rows={8}
              required
              defaultValue={template.body}
            />
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save template"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="font-medium">{template.name}</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
                Edit
              </Button>
              <ConfirmDeleteButton
                action={async () => {
                  await deleteCoverLetterTemplate(template.id);
                }}
                confirmMessage={`Delete ${template.name}?`}
              />
            </div>
          </div>
          <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
            {template.body}
          </pre>
        </>
      )}
    </li>
  );
}
