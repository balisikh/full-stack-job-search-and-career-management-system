"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { findOrCreateCompany } from "@/lib/companies";
import { findDuplicateApplication } from "@/lib/duplicates";
import { formatWebJobDescription, getWebJob } from "@/lib/web-jobs";

export async function saveWebJob(slug: string) {
  const user = await requireUser();
  const job = getWebJob(slug);
  if (!job) {
    return { error: "That job is no longer in the catalog." };
  }

  const duplicate = await findDuplicateApplication(user.id, job.company, job.title);
  if (duplicate) {
    redirect(`/applications/${duplicate.id}`);
  }

  const company = await findOrCreateCompany(user.id, job.company);
  const application = await prisma.application.create({
    data: {
      userId: user.id,
      companyId: company.id,
      title: job.title,
      description: formatWebJobDescription(job),
      location: job.location,
      salaryNotes: job.salaryNotes,
      employmentType: job.employmentType,
      workplace: job.workplace,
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
