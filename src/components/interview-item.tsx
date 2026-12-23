"use client";

import { useActionState, useState } from "react";
import { deleteInterview, updateInterview } from "@/app/actions/interviews";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { InterviewDebriefForm } from "@/components/interview-debrief-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function InterviewItem({
  interview,
}: {
  interview: {
    id: string;
    scheduledAtLabel: string;
    scheduledAtLocal: string;
    type: string | null;
    location: string | null;
    meetingUrl: string | null;
    interviewer: string | null;
    notes: string | null;
    debriefQuestions: string | null;
    debriefWentWell: string | null;
    debriefNextStep: string | null;
    debriefRating: number | null;
  };
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, saving] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await updateInterview(interview.id, formData);
      if (result?.success) setEditing(false);
      return result;
    },
    null,
  );

  return (
    <li className="rounded-md border p-3">
      {editing ? (
        <form action={formAction} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`scheduled-${interview.id}`}>Scheduled at</Label>
            <Input
              id={`scheduled-${interview.id}`}
              name="scheduledAt"
              type="datetime-local"
              required
              defaultValue={interview.scheduledAtLocal}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`type-${interview.id}`}>Type</Label>
            <Input
              id={`type-${interview.id}`}
              name="type"
              defaultValue={interview.type ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`interviewer-${interview.id}`}>Interviewer</Label>
            <Input
              id={`interviewer-${interview.id}`}
              name="interviewer"
              defaultValue={interview.interviewer ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`location-${interview.id}`}>Location</Label>
            <Input
              id={`location-${interview.id}`}
              name="location"
              defaultValue={interview.location ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`meeting-${interview.id}`}>Meeting link</Label>
            <Input
              id={`meeting-${interview.id}`}
              name="meetingUrl"
              type="url"
              defaultValue={interview.meetingUrl ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`notes-${interview.id}`}>Notes</Label>
            <Textarea
              id={`notes-${interview.id}`}
              name="notes"
              rows={3}
              defaultValue={interview.notes ?? ""}
            />
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save interview"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <p className="font-medium">{interview.scheduledAtLabel}</p>
          {interview.type && <p className="text-muted-foreground">{interview.type}</p>}
          {interview.interviewer && (
            <p className="text-muted-foreground">Interviewer: {interview.interviewer}</p>
          )}
          {interview.location && <p className="text-muted-foreground">{interview.location}</p>}
          {interview.meetingUrl && (
            <p>
              <a
                href={interview.meetingUrl}
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Join meeting
              </a>
            </p>
          )}
          {interview.notes && <p className="mt-1 whitespace-pre-wrap">{interview.notes}</p>}
          <InterviewDebriefForm
            key={`${interview.id}-${interview.debriefRating ?? ""}-${interview.debriefNextStep ?? ""}`}
            interview={interview}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <ConfirmDeleteButton
              action={async () => {
                await deleteInterview(interview.id);
              }}
              confirmMessage="Delete this interview?"
            />
          </div>
        </>
      )}
    </li>
  );
}
