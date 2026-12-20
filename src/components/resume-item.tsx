"use client";

import { useActionState, useState } from "react";
import {
  deleteResumeVersion,
  setActiveResume,
  updateResumeVersion,
} from "@/app/actions/profile";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function ResumeItem({
  resume,
}: {
  resume: { id: string; name: string; content: string; isActive: boolean };
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, saving] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await updateResumeVersion(resume.id, formData);
      if (result?.success) setEditing(false);
      return result;
    },
    null,
  );

  return (
    <li className="rounded-md border p-4">
      {editing ? (
        <form action={formAction} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`resume-name-${resume.id}`}>Version name</Label>
            <Input
              id={`resume-name-${resume.id}`}
              name="name"
              required
              defaultValue={resume.name}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`resume-content-${resume.id}`}>Markdown content</Label>
            <Textarea
              id={`resume-content-${resume.id}`}
              name="content"
              rows={8}
              required
              defaultValue={resume.content}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isActive"
              value="true"
              defaultChecked={resume.isActive}
            />
            Set as active resume
          </label>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save resume"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-medium">{resume.name}</span>
            {resume.isActive && <Badge>Active</Badge>}
            {!resume.isActive && (
              <form action={setActiveResume.bind(null, resume.id)}>
                <Button type="submit" variant="outline" size="sm">
                  Set active
                </Button>
              </form>
            )}
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <ConfirmDeleteButton
              action={async () => {
                await deleteResumeVersion(resume.id);
              }}
              confirmMessage={`Delete ${resume.name}?`}
            />
          </div>
          <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
            {resume.content}
          </pre>
        </>
      )}
    </li>
  );
}
