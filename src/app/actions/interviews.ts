"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

const interviewSchema = z.object({
  applicationId: z.string().min(1),
  scheduledAt: z.string().min(1),
  type: z.string().optional(),
  notes: z.string().optional(),
});

const interviewUpdateSchema = z.object({
  scheduledAt: z.string().min(1),
  type: z.string().optional(),
  notes: z.string().optional(),
});

async function getOwnedInterview(userId: string, id: string) {
  return prisma.interview.findFirst({
    where: { id, application: { userId } },
  });
}

export async function createInterview(formData: FormData) {
  const user = await requireUser();
  const parsed = interviewSchema.safeParse({
    applicationId: formData.get("applicationId"),
    scheduledAt: formData.get("scheduledAt"),
    type: formData.get("type") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: "Scheduled time is required." };

  const app = await prisma.application.findFirst({
    where: { id: parsed.data.applicationId, userId: user.id },
  });
  if (!app) return { error: "Application not found." };

  await prisma.interview.create({
    data: {
      applicationId: parsed.data.applicationId,
      scheduledAt: new Date(parsed.data.scheduledAt),
      type: parsed.data.type?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  revalidatePath(`/applications/${parsed.data.applicationId}`);
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/goals");
  return { success: true };
}

export async function updateInterview(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await getOwnedInterview(user.id, id);
  if (!existing) return { error: "Interview not found." };

  const parsed = interviewUpdateSchema.safeParse({
    scheduledAt: formData.get("scheduledAt"),
    type: formData.get("type") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: "Scheduled time is required." };

  await prisma.interview.update({
    where: { id },
    data: {
      scheduledAt: new Date(parsed.data.scheduledAt),
      type: parsed.data.type?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  revalidatePath(`/applications/${existing.applicationId}`);
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/goals");
  return { success: true };
}

export async function deleteInterview(id: string) {
  const user = await requireUser();
  const existing = await getOwnedInterview(user.id, id);
  if (!existing) return { error: "Interview not found." };

  await prisma.interview.delete({ where: { id } });
  revalidatePath(`/applications/${existing.applicationId}`);
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/goals");
  return { success: true };
}
