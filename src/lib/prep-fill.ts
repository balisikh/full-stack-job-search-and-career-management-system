import { prisma } from "@/lib/db";
import { PREP_PROMPTS } from "@/lib/prep";
import { draftPrepFromPosting } from "@/lib/prep-draft";

export async function fillEmptyPrepNotes(userId: string, applicationId: string) {
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId },
    include: { company: true, prepNotes: true },
  });
  if (!application) return;

  const draft = draftPrepFromPosting({
    title: application.title,
    company: application.company.name,
    description: application.description,
  });
  const existing = new Map(application.prepNotes.map((note) => [note.promptKey, note.body.trim()]));

  for (const prompt of PREP_PROMPTS) {
    if (existing.get(prompt.key)) continue;
    await prisma.prepNote.create({
      data: {
        userId,
        applicationId,
        promptKey: prompt.key,
        body: draft[prompt.key],
      },
    });
  }
}
