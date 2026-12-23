"use client";

import { useActionState } from "react";
import { createGoal, updateGoal } from "@/app/actions/goals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/lib/form-styles";
import type { GoalPeriod, GoalType } from "@prisma/client";

type Result = { error?: string; success?: boolean } | null;

export function GoalForm({
  goal,
}: {
  goal?: {
    id: string;
    type: GoalType;
    period: GoalPeriod;
    targetCount: number;
    customLabel: string | null;
  };
}) {
  const fieldPrefix = goal?.id ?? "new";
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => (goal ? updateGoal(goal.id, formData) : createGoal(formData)),
    null,
  );

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor={`${fieldPrefix}-type`}>Type</Label>
        <select
          id={`${fieldPrefix}-type`}
          name="type"
          className={selectClass}
          defaultValue={goal?.type ?? "APPLICATIONS_SUBMITTED"}
        >
          <option value="APPLICATIONS_SUBMITTED">Applications submitted</option>
          <option value="INTERVIEWS_COMPLETED">Interviews completed</option>
          <option value="CUSTOM">Custom</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldPrefix}-period`}>Period</Label>
        <select
          id={`${fieldPrefix}-period`}
          name="period"
          className={selectClass}
          defaultValue={goal?.period ?? "WEEKLY"}
        >
          <option value="WEEKLY">Weekly</option>
          <option value="MONTHLY">Monthly</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldPrefix}-targetCount`}>Target</Label>
        <Input
          id={`${fieldPrefix}-targetCount`}
          name="targetCount"
          type="number"
          min={1}
          defaultValue={goal?.targetCount ?? 5}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldPrefix}-customLabel`}>Custom label (if custom)</Label>
        <Input
          id={`${fieldPrefix}-customLabel`}
          name="customLabel"
          placeholder="Networking conversations"
          defaultValue={goal?.customLabel ?? ""}
        />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive md:col-span-2">
          {state.error}
        </p>
      )}
      {state?.success && goal && (
        <p className="text-sm text-muted-foreground md:col-span-2">Goal updated.</p>
      )}
      <Button type="submit" className="w-fit md:col-span-2" disabled={pending}>
        {pending ? (goal ? "Saving…" : "Creating…") : goal ? "Save goal" : "Create goal"}
      </Button>
    </form>
  );
}
