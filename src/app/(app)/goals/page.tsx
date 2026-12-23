import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { deleteGoal, updateCustomGoalProgressFromForm } from "@/app/actions/goals";
import { computeGoalProgress, GOAL_TYPE_LABELS, goalNeedsRenew } from "@/lib/goals";
import { formatUkDate } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { GoalForm } from "@/components/goal-form";
import { EmptyState } from "@/components/empty-state";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { RenewGoalButton } from "@/components/renew-goal-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function GoalsPage() {
  const user = await requireUser();
  const goals = await prisma.goal.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();
  const withProgress = await Promise.all(
    goals.map(async (goal) => ({
      goal,
      progress: await computeGoalProgress(user.id, goal),
      needsRenew: goalNeedsRenew(goal, now),
    })),
  );

  return (
    <div className="space-y-8">
      <PageHeading title="Goals" description="Weekly or monthly job search targets." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New goal</CardTitle>
        </CardHeader>
        <CardContent>
          <GoalForm />
        </CardContent>
      </Card>

      {withProgress.length === 0 ? (
        <EmptyState
          title="No goals yet"
          description="Set a weekly or monthly target so the dashboard can show progress."
        />
      ) : (
        <div className="grid gap-4">
          {withProgress.map(({ goal, progress, needsRenew }) => (
            <Card key={goal.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">
                    {goal.type === "CUSTOM" ? goal.customLabel : GOAL_TYPE_LABELS[goal.type]}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {goal.period.toLowerCase()} · {formatUkDate(goal.periodStart)} –{" "}
                    {formatUkDate(goal.periodEnd)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {needsRenew ? <Badge variant="secondary">Ended</Badge> : null}
                  <Badge variant="outline" className="px-3 py-1 text-base">
                    {progress} / {goal.targetCount}
                  </Badge>
                  {needsRenew ? <RenewGoalButton goalId={goal.id} /> : null}
                </div>
                <div className="w-full border-t pt-3">
                  <GoalForm
                    goal={{
                      id: goal.id,
                      type: goal.type,
                      period: goal.period,
                      targetCount: goal.targetCount,
                      customLabel: goal.customLabel,
                    }}
                  />
                </div>
                {goal.type === "CUSTOM" && (
                  <form
                    action={updateCustomGoalProgressFromForm.bind(null, goal.id)}
                    className="flex items-end gap-2"
                  >
                    <div className="space-y-1">
                      <Label htmlFor={`manual-${goal.id}`}>Update count</Label>
                      <Input
                        id={`manual-${goal.id}`}
                        name="manualCount"
                        type="number"
                        min={0}
                        defaultValue={goal.manualCount}
                      />
                    </div>
                    <Button type="submit" size="sm">
                      Save
                    </Button>
                  </form>
                )}
                <ConfirmDeleteButton
                  action={async () => {
                    "use server";
                    await deleteGoal(goal.id);
                  }}
                  confirmMessage="Delete this goal?"
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
