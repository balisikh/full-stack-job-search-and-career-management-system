"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

export async function createCoverLetterTemplate(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!name || !body) return { error: "Add a template name and cover-letter text." };

  await prisma.coverLetterTemplate.create({
    data: { userId: user.id, name: name.slice(0, 120), body },
  });
  revalidatePath("/profile");
  revalidatePath("/applications");
  return { success: true };
}

export async function updateCoverLetterTemplate(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.coverLetterTemplate.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { error: "Template not found." };

  const name = String(formData.get("name") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!name || !body) return { error: "Add a template name and cover-letter text." };

  await prisma.coverLetterTemplate.update({
    where: { id },
    data: { name: name.slice(0, 120), body },
  });
  revalidatePath("/profile");
  revalidatePath("/applications");
  return { success: true };
}

export async function deleteCoverLetterTemplate(id: string) {
  const user = await requireUser();
  const existing = await prisma.coverLetterTemplate.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { error: "Template not found." };

  await prisma.coverLetterTemplate.delete({ where: { id } });
  revalidatePath("/profile");
  revalidatePath("/applications");
  return { success: true };
}
