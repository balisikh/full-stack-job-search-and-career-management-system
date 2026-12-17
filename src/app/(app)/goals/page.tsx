import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { createGoal, updateCustomGoalProgressFromForm } from "@/app/actions/goals";
import { computeGoalProgress, GOAL_TYPE_LABELS } from "@/lib/goals";
import { PageHeading } from "@/components/page-heading";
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

  const withProgress = await Promise.all(
    goals.map(async (goal) => ({
      goal,
      progress: await computeGoalProgress(user.id, goal),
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
          <form action={createGoal} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <select
                id="type"
                name="type"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                defaultValue="APPLICATIONS_SUBMITTED"
              >
                <option value="APPLICATIONS_SUBMITTED">Applications submitted</option>
                <option value="INTERVIEWS_COMPLETED">Interviews completed</option>
                <option value="CUSTOM">Custom</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="period">Period</Label>
              <select
                id="period"
                name="period"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                defaultValue="WEEKLY"
              >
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
            <Button type="submit" className="md:col-span-2 w-fit">
              Create goal
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {withProgress.map(({ goal, progress }) => (
          <Card key={goal.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
              <div>
                <p className="font-medium">
                  {goal.type === "CUSTOM"
                    ? goal.customLabel
                    : GOAL_TYPE_LABELS[goal.type]}
                </p>
                <p className="text-sm text-muted-foreground">
                  {goal.period.toLowerCase()} · {goal.periodStart.toLocaleDateString()} –{" "}
                  {goal.periodEnd.toLocaleDateString()}
                </p>
              </div>
              <Badge variant="outline" className="text-base px-3 py-1">
                {progress} / {goal.targetCount}
              </Badge>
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
            </CardContent>
          </Card>
        ))}
        {withProgress.length === 0 && (
          <p className="text-sm text-muted-foreground">No goals yet.</p>
        )}
      </div>
    </div>
  );
}