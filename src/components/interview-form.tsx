"use client";

import { useActionState, useRef } from "react";
import { createInterview } from "@/app/actions/interviews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

export function InterviewForm({ applicationId }: { applicationId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await createInterview(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="space-y-3 border-t pt-4">
      <input type="hidden" name="applicationId" value={applicationId} />
      <div className="space-y-2">
        <Label htmlFor="scheduledAt">Scheduled at</Label>
        <Input id="scheduledAt" name="scheduledAt" type="datetime-local" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <Input id="type" name="type" placeholder="Phone, technical, onsite…" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="interviewer">Interviewer</Label>
        <Input id="interviewer" name="interviewer" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input id="location" name="location" placeholder="Office, video call…" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="meetingUrl">Meeting link</Label>
        <Input id="meetingUrl" name="meetingUrl" type="url" placeholder="https://" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={3} />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Adding…" : "Add interview"}
      </Button>
    </form>
  );
}
