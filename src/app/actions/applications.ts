"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ApplicationStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { findOrCreateCompany } from "@/lib/companies";
import { APPLICATION_STATUSES } from "@/lib/constants";

const applicationSchema = z.object({
  title: z.string().min(1).max(200),
  companyName: z.string().min(1).max(200),
  description: z.string().optional(),
  jobUrl: z.string().url().optional().or(z.literal("")),
  location: z.string().optional(),
  salaryNotes: z.string().optional(),
  resumeVersionId: z.string().optional(),
  followUpAt: z.string().optional(),
});

async function getOwnedApplication(userId: string, id: string) {
  return prisma.application.findFirst({ where: { id, userId } });
}

export async function createApplication(formData: FormData) {
  const user = await requireUser();
  const parsed = applicationSchema.safeParse({
    title: formData.get("title"),
    companyName: formData.get("companyName"),
    description: formData.get("description") || undefined,
    jobUrl: formData.get("jobUrl") || "",
    location: formData.get("location") || undefined,
    salaryNotes: formData.get("salaryNotes") || undefined,
    resumeVersionId:
      formData.get("resumeVersionId")?.toString().trim() || undefined,
    followUpAt: formData.get("followUpAt") || undefined,
  });

  if (!parsed.success) {
    return { error: "Check required fields and URL format." };
  }

  const company = await findOrCreateCompany(user.id, parsed.data.companyName);
  const followUpAt = parsed.data.followUpAt
    ? new Date(parsed.data.followUpAt)
    : undefined;

  const app = await prisma.application.create({
    data: {
      userId: user.id,
      companyId: company.id,
      title: parsed.data.title.trim(),
      description: parsed.data.description?.trim() || null,
      jobUrl: parsed.data.jobUrl || null,
      location: parsed.data.location?.trim() || null,
      salaryNotes: parsed.data.salaryNotes?.trim() || null,
      resumeVersionId: parsed.data.resumeVersionId || null,
      followUpAt,
      status: "SAVED",
      statusChanges: {
        create: { toStatus: "SAVED" },
      },
    },
  });

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  redirect(`/applications/${app.id}`);
}

export async function updateApplication(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await getOwnedApplication(user.id, id);
  if (!existing) return { error: "Application not found." };

  const parsed = applicationSchema.safeParse({
    title: formData.get("title"),
    companyName: formData.get("companyName"),
    description: formData.get("description") || undefined,
    jobUrl: formData.get("jobUrl") || "",
    location: formData.get("location") || undefined,
    salaryNotes: formData.get("salaryNotes") || undefined,
    resumeVersionId:
      formData.get("resumeVersionId")?.toString().trim() || undefined,
    followUpAt: formData.get("followUpAt") || undefined,
  });

  if (!parsed.success) return { error: "Invalid application data." };

  const company = await findOrCreateCompany(user.id, parsed.data.companyName);
  const followUpAt = parsed.data.followUpAt
    ? new Date(parsed.data.followUpAt)
    : null;

  await prisma.application.update({
    where: { id },
    data: {
      title: parsed.data.title.trim(),
      companyId: company.id,
      description: parsed.data.description?.trim() || null,
      jobUrl: parsed.data.jobUrl || null,
      location: parsed.data.location?.trim() || null,
      salaryNotes: parsed.data.salaryNotes?.trim() || null,
      resumeVersionId: parsed.data.resumeVersionId || null,
      followUpAt,
    },
  });

  revalidatePath(`/applications/${id}`);
  revalidatePath("/applications");
  return { success: true };
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<void> {
  const user = await requireUser();
  if (!APPLICATION_STATUSES.includes(status)) {
    return;
  }

  const existing = await getOwnedApplication(user.id, id);
  if (!existing) return;
  if (existing.status === status) return;

  const appliedAt =
    status !== "SAVED" && !existing.appliedAt ? new Date() : existing.appliedAt;

  await prisma.$transaction([
    prisma.application.update({
      where: { id },
      data: { status, appliedAt },
    }),
    prisma.statusChange.create({
      data: {
        applicationId: id,
        fromStatus: existing.status,
        toStatus: status,
      },
    }),
  ]);

  revalidatePath("/applications");
  revalidatePath(`/applications/${id}`);
  revalidatePath("/dashboard");
}

export async function deleteApplication(id: string): Promise<void> {
  const user = await requireUser();
  const existing = await getOwnedApplication(user.id, id);
  if (!existing) return;

  await prisma.application.delete({ where: { id } });
  revalidatePath("/applications");
  revalidatePath("/dashboard");
  redirect("/applications");
}