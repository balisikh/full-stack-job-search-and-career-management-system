"use client";

import { useActionState } from "react";
import { createGoal } from "@/app/actions/goals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/lib/form-styles";

type Result = { error?: string; success?: boolean } | null;

export function GoalForm() {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => createGoal(formData),
    null,
  );

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <select id="type" name="type" className={selectClass} defaultValue="APPLICATIONS_SUBMITTED">
          <option value="APPLICATIONS_SUBMITTED">Applications submitted</option>
          <option value="INTERVIEWS_COMPLETED">Interviews completed</option>
          <option value="CUSTOM">Custom</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="period">Period</Label>
        <select id="period" name="period" className={selectClass} defaultValue="WEEKLY">
          <option value="WEEKLY">Weekly</option>
          <option value="MONTHLY">Monthly</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="targetCount">Target</Label>
        <Input id="targetCount" name="targetCount" type="number" min={1} defaultValue={5} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="customLabel">Custom label (if custom)</Label>
        <Input id="customLabel" name="customLabel" placeholder="Networking conversations" />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive md:col-span-2">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-fit md:col-span-2" disabled={pending}>
        {pending ? "Creating…" : "Create goal"}
      </Button>
    </form>
  );
}
