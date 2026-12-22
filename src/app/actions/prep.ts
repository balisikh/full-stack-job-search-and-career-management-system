"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { PREP_PROMPTS } from "@/lib/prep";
import { fillEmptyPrepNotes } from "@/lib/prep-fill";

export async function savePrepNotes(applicationId: string, formData: FormData) {
  const user = await requireUser();
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId: user.id },
  });
  if (!application) return { error: "Application not found." };

  for (const prompt of PREP_PROMPTS) {
    const body = formData.get(prompt.key)?.toString().trim() ?? "";
    if (!body) {
      await prisma.prepNote.deleteMany({
        where: { applicationId, promptKey: prompt.key, userId: user.id },
      });
      continue;
    }

    await prisma.prepNote.upsert({
      where: {
        applicationId_promptKey: { applicationId, promptKey: prompt.key },
      },
      create: {
        userId: user.id,
        applicationId,
        promptKey: prompt.key,
        body,
      },
      update: { body },
    });
  }

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/applications/${applicationId}/prep`);
  return { success: true };
}

export async function fillPrepFromPosting(applicationId: string): Promise<void> {
  const user = await requireUser();
  await fillEmptyPrepNotes(user.id, applicationId);
  revalidatePath(`/applications/${applicationId}`);
  revalidatePath(`/applications/${applicationId}/prep`);
}
