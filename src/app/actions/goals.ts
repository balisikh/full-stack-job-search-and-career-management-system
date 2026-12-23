"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { GoalPeriod, GoalType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { getPeriodBounds } from "@/lib/goals";

const goalSchema = z.object({
  type: z.enum(["APPLICATIONS_SUBMITTED", "INTERVIEWS_COMPLETED", "CUSTOM"]),
  period: z.enum(["WEEKLY", "MONTHLY"]),
  targetCount: z.coerce.number().int().min(1).max(1000),
  customLabel: z.string().optional(),
});

export async function createGoal(formData: FormData) {
  const user = await requireUser();
  const parsed = goalSchema.safeParse({
    type: formData.get("type"),
    period: formData.get("period"),
    targetCount: formData.get("targetCount"),
    customLabel: formData.get("customLabel") || undefined,
  });
  if (!parsed.success) return { error: "Check the goal type, period, and target." };

  if (parsed.data.type === "CUSTOM" && !parsed.data.customLabel?.trim()) {
    return { error: "Custom goals need a label." };
  }

  const { periodStart, periodEnd } = getPeriodBounds(
    parsed.data.period as GoalPeriod,
  );

  await prisma.goal.create({
    data: {
      userId: user.id,
      type: parsed.data.type as GoalType,
      period: parsed.data.period as GoalPeriod,
      targetCount: parsed.data.targetCount,
      customLabel: parsed.data.customLabel?.trim() || null,
      periodStart,
      periodEnd,
    },
  });

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/review");
  return { success: true };
}

export async function updateGoal(id: string, formData: FormData) {
  const user = await requireUser();
  const goal = await prisma.goal.findFirst({ where: { id, userId: user.id } });
  if (!goal) return { error: "Goal not found." };

  const parsed = goalSchema.safeParse({
    type: formData.get("type"),
    period: formData.get("period"),
    targetCount: formData.get("targetCount"),
    customLabel: formData.get("customLabel") || undefined,
  });
  if (!parsed.success) return { error: "Check the goal type, period, and target." };

  if (parsed.data.type === "CUSTOM" && !parsed.data.customLabel?.trim()) {
    return { error: "Custom goals need a label." };
  }

  const periodChanged = parsed.data.period !== goal.period;
  const bounds = periodChanged
    ? getPeriodBounds(parsed.data.period as GoalPeriod)
    : { periodStart: goal.periodStart, periodEnd: goal.periodEnd };

  await prisma.goal.update({
    where: { id },
    data: {
      type: parsed.data.type as GoalType,
      period: parsed.data.period as GoalPeriod,
      targetCount: parsed.data.targetCount,
      customLabel: parsed.data.type === "CUSTOM" ? parsed.data.customLabel?.trim() || null : null,
      periodStart: bounds.periodStart,
      periodEnd: bounds.periodEnd,
      manualCount: parsed.data.type === "CUSTOM" ? goal.manualCount : 0,
    },
  });

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/review");
  return { success: true };
}

export async function renewGoal(id: string) {
  const user = await requireUser();
  const goal = await prisma.goal.findFirst({ where: { id, userId: user.id } });
  if (!goal) return { error: "Goal not found." };
  if (goal.periodEnd >= new Date()) {
    return { error: "This goal is already in the current period." };
  }

  const { periodStart, periodEnd } = getPeriodBounds(goal.period);
  await prisma.goal.update({
    where: { id },
    data: {
      periodStart,
      periodEnd,
      manualCount: goal.type === "CUSTOM" ? 0 : goal.manualCount,
    },
  });

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/review");
  return { success: true };
}

export async function deleteGoal(id: string) {
  const user = await requireUser();
  const goal = await prisma.goal.findFirst({ where: { id, userId: user.id } });
  if (!goal) return { error: "Goal not found." };

  await prisma.goal.delete({ where: { id } });
  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/review");
  return { success: true };
}

export async function updateCustomGoalProgressFromForm(
  id: string,
  formData: FormData,
): Promise<void> {
  const manualCount = Number(formData.get("manualCount"));
  await updateCustomGoalProgress(id, manualCount);
}

export async function updateCustomGoalProgress(id: string, manualCount: number) {
  const user = await requireUser();
  const goal = await prisma.goal.findFirst({ where: { id, userId: user.id } });
  if (!goal || goal.type !== "CUSTOM") return;

  await prisma.goal.update({
    where: { id },
    data: { manualCount: Math.max(0, manualCount) },
  });

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/review");
}