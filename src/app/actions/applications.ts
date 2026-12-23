"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ApplicationSource, ApplicationStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { findOrCreateCompany } from "@/lib/companies";
import { findDuplicateApplication } from "@/lib/duplicates";
import { applyProfileDefaults } from "@/lib/profile-defaults";
import { APPLICATION_SOURCES, inferApplicationSource } from "@/lib/application-source";
import { followUpAfterApplying } from "@/lib/follow-up";
import {
  deleteApplicationAutoReminders,
  syncApplicationDeadlineReminders,
} from "@/lib/auto-reminders";
import { salaryFieldsFromForm } from "@/lib/salary";
import {
  formatApplicationRoleDescription,
  splitRoleLines,
} from "@/lib/application-role";
import { isFullJobPosting } from "@/lib/job-posting-layout";
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  SPONSORSHIP_OPTIONS,
  WORKPLACES,
} from "@/lib/constants";
import { isHttpUrl } from "@/lib/assessment";

const applicationSchema = z.object({
  title: z.string().min(1).max(200),
  companyName: z.string().min(1).max(200),
  description: z.string().optional(),
  jobUrl: z.string().url().optional().or(z.literal("")),
  source: z.enum(["COMPANY_SITE", "LINKEDIN", "REFERRAL", "OTHER"]).optional().or(z.literal("")),
  location: z.string().optional(),
  salaryNotes: z.string().optional(),
  salaryMin: z.string().optional(),
  salaryMax: z.string().optional(),
  salaryExpected: z.string().optional(),
  employmentType: z.enum(["PERMANENT", "CONTRACT", "TEMPORARY", "INTERNSHIP"]).optional().or(z.literal("")),
  workplace: z.enum(["ONSITE", "HYBRID", "REMOTE"]).optional().or(z.literal("")),
  noticePeriod: z.string().optional(),
  sponsorship: z.enum(["NOT_REQUIRED", "REQUIRED", "OFFERED", "UNKNOWN"]).optional().or(z.literal("")),
  rightToWork: z.enum(["true", "false"]).optional().or(z.literal("")),
  commute: z.string().optional(),
  offerSalary: z.string().optional(),
  offerSalaryAmount: z.string().optional(),
  offerNotes: z.string().optional(),
  offerDeadline: z.string().optional(),
  assessmentDeadline: z.string().optional(),
  assessmentType: z.string().max(120).optional(),
  assessmentUrl: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((value) => !value || isHttpUrl(value)),
  assessmentNotes: z.string().optional(),
  coverLetter: z.string().optional(),
  resumeVersionId: z.string().optional(),
  followUpAt: z.string().optional(),
  appliedAt: z.string().optional(),
  rejectionReason: z.string().optional(),
  allowDuplicate: z.string().optional(),
  summary: z.string().optional(),
  experience: z.string().optional(),
  skills: z.string().optional(),
  duties: z.string().optional(),
  responsibilities: z.string().optional(),
});

function readApplicationForm(formData: FormData) {
  return applicationSchema.safeParse({
    title: formData.get("title"),
    companyName: formData.get("companyName"),
    description: formData.get("description") || undefined,
    jobUrl: formData.get("jobUrl") || "",
    source: formData.get("source") || "",
    location: formData.get("location") || undefined,
    salaryNotes: formData.get("salaryNotes") || undefined,
    salaryMin: formData.get("salaryMin") || undefined,
    salaryMax: formData.get("salaryMax") || undefined,
    salaryExpected: formData.get("salaryExpected") || undefined,
    employmentType: formData.get("employmentType") || "",
    workplace: formData.get("workplace") || "",
    noticePeriod: formData.get("noticePeriod") || undefined,
    sponsorship: formData.get("sponsorship") || "",
    rightToWork: formData.get("rightToWork") || "",
    commute: formData.get("commute") || undefined,
    offerSalary: formData.get("offerSalary") || undefined,
    offerSalaryAmount: formData.get("offerSalaryAmount") || undefined,
    offerNotes: formData.get("offerNotes") || undefined,
    offerDeadline: formData.get("offerDeadline") || undefined,
    assessmentDeadline: formData.get("assessmentDeadline") || undefined,
    assessmentType: formData.get("assessmentType") || undefined,
    assessmentUrl: formData.get("assessmentUrl") || "",
    assessmentNotes: formData.get("assessmentNotes") || undefined,
    coverLetter: formData.get("coverLetter") || undefined,
    resumeVersionId: formData.get("resumeVersionId")?.toString().trim() || undefined,
    followUpAt: formData.get("followUpAt") || undefined,
    appliedAt: formData.get("appliedAt") || undefined,
    rejectionReason: formData.get("rejectionReason") || undefined,
    allowDuplicate: formData.get("allowDuplicate") || undefined,
    summary: formData.get("summary") || undefined,
    experience: formData.get("experience") || undefined,
    skills: formData.get("skills") || undefined,
    duties: formData.get("duties") || undefined,
    responsibilities: formData.get("responsibilities") || undefined,
  });
}

function applicationDetails(data: z.infer<typeof applicationSchema>) {
  return {
    title: data.title.trim(),
    description:
      (isFullJobPosting(data.description) ? data.description?.trim() : "") ||
      formatApplicationRoleDescription({
        summary: data.summary,
        experience: data.experience,
        skills: splitRoleLines(data.skills),
        duties: splitRoleLines(data.duties),
        responsibilities: splitRoleLines(data.responsibilities),
      }) ||
      data.description?.trim() ||
      null,
    jobUrl: data.jobUrl || null,
    source:
      data.source && APPLICATION_SOURCES.includes(data.source as ApplicationSource)
        ? (data.source as ApplicationSource)
        : inferApplicationSource(data.jobUrl),
    location: data.location?.trim() || null,
    ...salaryFieldsFromForm({
      salaryNotes: data.salaryNotes,
      salaryMin: data.salaryMin,
      salaryMax: data.salaryMax,
      salaryExpected: data.salaryExpected,
      offerSalary: data.offerSalary,
      offerSalaryAmount: data.offerSalaryAmount,
    }),
    employmentType:
      data.employmentType && EMPLOYMENT_TYPES.includes(data.employmentType)
        ? data.employmentType
        : null,
    workplace: data.workplace && WORKPLACES.includes(data.workplace) ? data.workplace : null,
    noticePeriod: data.noticePeriod?.trim() || null,
    sponsorship:
      data.sponsorship && SPONSORSHIP_OPTIONS.includes(data.sponsorship)
        ? data.sponsorship
        : null,
    rightToWork: data.rightToWork === "true" ? true : data.rightToWork === "false" ? false : null,
    commute: data.commute?.trim() || null,
    offerNotes: data.offerNotes?.trim() || null,
    offerDeadline: data.offerDeadline ? new Date(data.offerDeadline) : null,
    assessmentDeadline: data.assessmentDeadline ? new Date(data.assessmentDeadline) : null,
    assessmentType: data.assessmentType?.trim() || null,
    assessmentUrl: data.assessmentUrl || null,
    assessmentNotes: data.assessmentNotes?.trim() || null,
    coverLetter: data.coverLetter?.trim() || null,
    resumeVersionId: data.resumeVersionId || null,
    followUpAt: data.followUpAt ? new Date(data.followUpAt) : null,
    appliedAt: data.appliedAt ? new Date(data.appliedAt) : null,
    rejectionReason: data.rejectionReason?.trim() || null,
  };
}

function revalidateApplicationPaths(id?: string) {
  revalidatePath("/applications");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/offers");
  revalidatePath("/salaries");
  revalidatePath("/reminders");
  revalidatePath("/analytics");
  revalidatePath("/review");
  if (id) {
    revalidatePath(`/applications/${id}`);
    revalidatePath(`/applications/${id}/prep`);
  }
}

async function getOwnedApplication(userId: string, id: string) {
  return prisma.application.findFirst({ where: { id, userId } });
}

export async function createApplication(formData: FormData) {
  const user = await requireUser();
  const parsed = readApplicationForm(formData);

  if (!parsed.success) {
    return { error: "Check required fields and URL format." };
  }

  const duplicate = await findDuplicateApplication(
    user.id,
    parsed.data.companyName,
    parsed.data.title,
  );
  if (duplicate && parsed.data.allowDuplicate !== "true") {
    return {
      error: `You already have ${duplicate.title} at ${duplicate.company.name}. Tick Save anyway to add another copy.`,
      duplicateId: duplicate.id,
    };
  }

  const company = await findOrCreateCompany(user.id, parsed.data.companyName);
  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: {
      noticePeriod: true,
      sponsorship: true,
      rightToWork: true,
      commute: true,
    },
  });
  const details = applyProfileDefaults(applicationDetails(parsed.data), profile);

  const app = await prisma.application.create({
    data: {
      userId: user.id,
      companyId: company.id,
      ...details,
      status: "SAVED",
      statusChanges: {
        create: { toStatus: "SAVED" },
      },
    },
  });

  await syncApplicationDeadlineReminders({
    userId: user.id,
    applicationId: app.id,
    title: app.title,
    companyName: company.name,
    offerDeadline: app.offerDeadline,
    assessmentDeadline: app.assessmentDeadline,
    assessmentType: app.assessmentType,
  });

  revalidateApplicationPaths(app.id);
  redirect(`/applications/${app.id}`);
}

export async function updateApplication(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await getOwnedApplication(user.id, id);
  if (!existing) return { error: "Application not found." };

  const parsed = readApplicationForm(formData);

  if (!parsed.success) return { error: "Invalid application data." };

  const duplicate = await findDuplicateApplication(
    user.id,
    parsed.data.companyName,
    parsed.data.title,
    id,
  );
  if (duplicate && parsed.data.allowDuplicate !== "true") {
    return {
      error: `You already have ${duplicate.title} at ${duplicate.company.name}. Tick Save anyway to keep both.`,
      duplicateId: duplicate.id,
    };
  }

  const company = await findOrCreateCompany(user.id, parsed.data.companyName);

  const updated = await prisma.application.update({
    where: { id },
    data: {
      companyId: company.id,
      ...applicationDetails(parsed.data),
    },
  });

  await syncApplicationDeadlineReminders({
    userId: user.id,
    applicationId: id,
    title: updated.title,
    companyName: company.name,
    offerDeadline: updated.offerDeadline,
    assessmentDeadline: updated.assessmentDeadline,
    assessmentType: updated.assessmentType,
  });

  revalidateApplicationPaths(id);
  return { success: true };
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  rejectionReason?: string,
): Promise<void> {
  const user = await requireUser();
  if (!APPLICATION_STATUSES.includes(status)) {
    return;
  }

  const existing = await getOwnedApplication(user.id, id);
  if (!existing) return;
  if (existing.status === status && status !== "REJECTED") return;

  const appliedAt =
    status !== "SAVED" && !existing.appliedAt ? new Date() : existing.appliedAt;
  const followUpAt =
    status === "APPLIED" && !existing.followUpAt ? followUpAfterApplying() : existing.followUpAt;
  const nextReason =
    status === "REJECTED"
      ? rejectionReason?.trim() || existing.rejectionReason
      : existing.rejectionReason;

  if (existing.status === status && nextReason === existing.rejectionReason) return;

  await prisma.$transaction([
    prisma.application.update({
      where: { id },
      data: { status, appliedAt, followUpAt, rejectionReason: nextReason },
    }),
    prisma.statusChange.create({
      data: {
        applicationId: id,
        fromStatus: existing.status,
        toStatus: status,
      },
    }),
  ]);

  revalidateApplicationPaths(id);
}

export async function decideOffer(
  id: string,
  decision: "ACCEPTED" | "WITHDRAWN",
): Promise<void> {
  if (decision !== "ACCEPTED" && decision !== "WITHDRAWN") return;
  await updateApplicationStatus(id, decision);
}

export async function deleteApplication(id: string): Promise<void> {
  const user = await requireUser();
  const existing = await getOwnedApplication(user.id, id);
  if (!existing) return;

  await deleteApplicationAutoReminders(user.id, id);
  await prisma.application.delete({ where: { id } });
  revalidateApplicationPaths();
  redirect("/applications");
}