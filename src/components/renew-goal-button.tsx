"use client";

import { useActionState } from "react";
import { renewGoal } from "@/app/actions/goals";
import { Button } from "@/components/ui/button";

type Result = { error?: string; success?: boolean } | null;

export function RenewGoalButton({ goalId }: { goalId: string }) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async () => renewGoal(goalId),
    null,
  );

  return (
    <form action={formAction} className="space-y-1">
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "Renewing…" : "Renew for this period"}
      </Button>
      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
