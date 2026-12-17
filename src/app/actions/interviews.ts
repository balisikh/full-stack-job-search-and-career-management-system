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

export async function createInterview(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = interviewSchema.safeParse({
    applicationId: formData.get("applicationId"),
    scheduledAt: formData.get("scheduledAt"),
    type: formData.get("type") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return;

  const app = await prisma.application.findFirst({
    where: { id: parsed.data.applicationId, userId: user.id },
  });
  if (!app) return;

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
}