"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { findOrCreateCompany } from "@/lib/companies";
import { findDuplicateApplication } from "@/lib/duplicates";
import { catalogJobToWebJob } from "@/lib/catalog-jobs";
import { formatWebJobDescription, getWebJob } from "@/lib/web-jobs";
import { applyProfileDefaults } from "@/lib/profile-defaults";
import { salaryFieldsFromForm } from "@/lib/salary";

export async function saveWebJob(slug: string) {
  const user = await requireUser();
  const catalogJob = getWebJob(slug);
  const ownedJob = catalogJob
    ? null
    : await prisma.catalogJob.findFirst({
        where: { userId: user.id, slug },
      });
  const job = catalogJob ?? (ownedJob ? catalogJobToWebJob(ownedJob) : null);
  if (!job) {
    return { error: "That job is no longer in the catalog." };
  }

  const duplicate = await findDuplicateApplication(user.id, job.company, job.title);
  if (duplicate) {
    redirect(`/applications/${duplicate.id}`);
  }

  const company = await findOrCreateCompany(user.id, job.company);
  if (!company.website && job.applyUrl) {
    await prisma.company.update({
      where: { id: company.id },
      data: { website: job.applyUrl },
    });
  }
  const [profile, activeResume] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: {
        noticePeriod: true,
        sponsorship: true,
        rightToWork: true,
        commute: true,
      },
    }),
    prisma.resumeVersion.findFirst({
      where: { userId: user.id, isActive: true },
      select: { id: true },
    }),
  ]);
  const defaults = applyProfileDefaults(
    {
      noticePeriod: null,
      sponsorship: null,
      rightToWork: null,
      commute: null,
    },
    profile,
  );
  const application = await prisma.application.create({
    data: {
      userId: user.id,
      companyId: company.id,
      title: job.title,
      description: formatWebJobDescription(job),
      jobUrl: job.applyUrl || null,
      source: "COMPANY_SITE",
      location: job.location,
      ...salaryFieldsFromForm({ salaryNotes: job.salaryNotes }),
      employmentType: job.employmentType,
      workplace: job.workplace,
      noticePeriod: defaults.noticePeriod,
      sponsorship: defaults.sponsorship,
      rightToWork: defaults.rightToWork,
      commute: defaults.commute,
      resumeVersionId: activeResume?.id ?? null,
      status: "SAVED",
      statusChanges: {
        create: { toStatus: "SAVED" },
      },
    },
  });

  revalidatePath("/jobs");
  revalidatePath(`/jobs/${job.slug}`);
  revalidatePath("/applications");
  revalidatePath("/dashboard");
  redirect(`/applications/${application.id}`);
}
