"use client";

import { useActionState } from "react";
import { saveInterviewDebrief } from "@/app/actions/interviews";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { selectClass } from "@/lib/form-styles";

type Result = { error?: string; success?: boolean } | null;

export function InterviewDebriefForm({
  interview,
}: {
  interview: {
    id: string;
    debriefQuestions: string | null;
    debriefWentWell: string | null;
    debriefNextStep: string | null;
    debriefRating: number | null;
  };
}) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => saveInterviewDebrief(interview.id, formData),
    null,
  );

  return (
    <form action={formAction} className="mt-3 space-y-3 border-t pt-3">
      <p className="text-sm font-medium">Post-interview debrief</p>
      <div className="space-y-1.5">
        <Label htmlFor={`questions-${interview.id}`}>Questions they asked</Label>
        <Textarea
          id={`questions-${interview.id}`}
          name="debriefQuestions"
          rows={3}
          defaultValue={interview.debriefQuestions ?? ""}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`went-well-${interview.id}`}>How it went</Label>
        <Textarea
          id={`went-well-${interview.id}`}
          name="debriefWentWell"
          rows={3}
          defaultValue={interview.debriefWentWell ?? ""}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`next-step-${interview.id}`}>Next step</Label>
        <Textarea
          id={`next-step-${interview.id}`}
          name="debriefNextStep"
          rows={2}
          defaultValue={interview.debriefNextStep ?? ""}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`rating-${interview.id}`}>Rating</Label>
        <select
          id={`rating-${interview.id}`}
          name="debriefRating"
          defaultValue={interview.debriefRating?.toString() ?? ""}
          className={selectClass}
        >
          <option value="">Not rated</option>
          {[1, 2, 3, 4, 5].map((rating) => (
            <option key={rating} value={rating}>
              {rating}
            </option>
          ))}
        </select>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state?.success && <p className="text-sm text-muted-foreground">Debrief saved.</p>}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Saving…" : "Save debrief"}
      </Button>
    </form>
  );
}
