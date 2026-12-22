"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { SPONSORSHIP_OPTIONS } from "@/lib/constants";

const profileSchema = z.object({
  headline: z.string().optional(),
  summary: z.string().optional(),
  linkedInUrl: z.string().url().optional().or(z.literal("")),
  githubUrl: z.string().url().optional().or(z.literal("")),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  skills: z.string().optional(),
  targetRoles: z.string().optional(),
  noticePeriod: z.string().optional(),
  sponsorship: z.enum(["NOT_REQUIRED", "REQUIRED", "OFFERED", "UNKNOWN"]).optional().or(z.literal("")),
  rightToWork: z.enum(["true", "false"]).optional().or(z.literal("")),
  commute: z.string().optional(),
  targetSalary: z.string().optional(),
});

function splitList(value?: string) {
  return (
    value
      ?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) ?? []
  );
}

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    headline: formData.get("headline") || undefined,
    summary: formData.get("summary") || undefined,
    linkedInUrl: formData.get("linkedInUrl") || "",
    githubUrl: formData.get("githubUrl") || "",
    websiteUrl: formData.get("websiteUrl") || "",
    skills: formData.get("skills") || undefined,
    targetRoles: formData.get("targetRoles") || undefined,
    noticePeriod: formData.get("noticePeriod") || undefined,
    sponsorship: formData.get("sponsorship") || "",
    rightToWork: formData.get("rightToWork") || "",
    commute: formData.get("commute") || undefined,
    targetSalary: formData.get("targetSalary")?.toString() || undefined,
  });
  if (!parsed.success) {
    return { error: "Check the LinkedIn, GitHub, and website URLs." };
  }

  const targetSalaryValue = parsed.data.targetSalary?.trim()
    ? Number(parsed.data.targetSalary)
    : null;
  if (
    targetSalaryValue != null &&
    (!Number.isFinite(targetSalaryValue) || targetSalaryValue < 0 || targetSalaryValue > 1_000_000)
  ) {
    return { error: "Enter a target salary in pounds, or leave it blank." };
  }

  const profileData = {
    headline: parsed.data.headline?.trim() || null,
    summary: parsed.data.summary?.trim() || null,
    linkedInUrl: parsed.data.linkedInUrl || null,
    githubUrl: parsed.data.githubUrl || null,
    websiteUrl: parsed.data.websiteUrl || null,
    skills: splitList(parsed.data.skills),
    targetRoles: splitList(parsed.data.targetRoles),
    noticePeriod: parsed.data.noticePeriod?.trim() || null,
    sponsorship:
      parsed.data.sponsorship && SPONSORSHIP_OPTIONS.includes(parsed.data.sponsorship)
        ? parsed.data.sponsorship
        : null,
    rightToWork:
      parsed.data.rightToWork === "true" ? true : parsed.data.rightToWork === "false" ? false : null,
    commute: parsed.data.commute?.trim() || null,
    targetSalary: targetSalaryValue && targetSalaryValue > 0 ? Math.round(targetSalaryValue) : null,
  };

  await prisma.profile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      ...profileData,
    },
    update: profileData,
  });

  revalidatePath("/profile");
  revalidatePath("/jobs");
  revalidatePath("/applications/new");
  revalidatePath("/analytics");
  return { success: true };
}

const resumeSchema = z.object({
  name: z.string().min(1).max(120),
  content: z.string().min(1),
  isActive: z.enum(["true", "false"]).optional(),
});

export async function createResumeVersion(formData: FormData) {
  const user = await requireUser();
  const parsed = resumeSchema.safeParse({
    name: formData.get("name"),
    content: formData.get("content"),
    isActive: formData.get("isActive")?.toString(),
  });
  if (!parsed.success) return { error: "Name and content are required." };

  const isActive = parsed.data.isActive === "true";

  if (isActive) {
    await prisma.resumeVersion.updateMany({
      where: { userId: user.id },
      data: { isActive: false },
    });
  }

  await prisma.resumeVersion.create({
    data: {
      userId: user.id,
      name: parsed.data.name.trim(),
      content: parsed.data.content,
      isActive,
    },
  });

  revalidatePath("/profile");
  return { success: true };
}

export async function updateResumeVersion(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.resumeVersion.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { error: "Resume not found." };

  const parsed = resumeSchema.safeParse({
    name: formData.get("name"),
    content: formData.get("content"),
    isActive: formData.get("isActive")?.toString(),
  });
  if (!parsed.success) return { error: "Name and content are required." };

  const isActive = parsed.data.isActive === "true" || existing.isActive;

  if (parsed.data.isActive === "true") {
    await prisma.resumeVersion.updateMany({
      where: { userId: user.id },
      data: { isActive: false },
    });
  }

  await prisma.resumeVersion.update({
    where: { id },
    data: {
      name: parsed.data.name.trim(),
      content: parsed.data.content,
      isActive,
    },
  });

  revalidatePath("/profile");
  return { success: true };
}

export async function deleteResumeVersion(id: string) {
  const user = await requireUser();
  const existing = await prisma.resumeVersion.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { error: "Resume not found." };

  await prisma.resumeVersion.delete({ where: { id } });
  revalidatePath("/profile");
  revalidatePath("/applications");
  return { success: true };
}

export async function setActiveResume(id: string): Promise<void> {
  const user = await requireUser();
  const resume = await prisma.resumeVersion.findFirst({
    where: { id, userId: user.id },
  });
  if (!resume) return;

  await prisma.$transaction([
    prisma.resumeVersion.updateMany({
      where: { userId: user.id },
      data: { isActive: false },
    }),
    prisma.resumeVersion.update({ where: { id }, data: { isActive: true } }),
  ]);

  revalidatePath("/profile");
}