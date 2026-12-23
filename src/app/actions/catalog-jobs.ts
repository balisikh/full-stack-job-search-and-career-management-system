"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { catalogJobSlug, parseCatalogJobForm } from "@/lib/catalog-jobs";
import { getWebJob } from "@/lib/web-jobs";

function revalidateCatalogPaths(slug?: string) {
  revalidatePath("/jobs");
  if (slug) revalidatePath(`/jobs/${slug}`);
}

async function uniqueCatalogSlug(userId: string, title: string, company: string) {
  const base = catalogJobSlug(title, company);
  if (!getWebJob(base)) {
    const existing = await prisma.catalogJob.findFirst({
      where: { userId, slug: base },
      select: { id: true },
    });
    if (!existing) return base;
  }

  for (let i = 2; i < 50; i += 1) {
    const slug = `${base}-${i}`;
    if (getWebJob(slug)) continue;
    const existing = await prisma.catalogJob.findFirst({
      where: { userId, slug },
      select: { id: true },
    });
    if (!existing) return slug;
  }

  return `${base}-${Date.now()}`;
}

export async function createCatalogJob(formData: FormData) {
  const user = await requireUser();
  const parsed = parseCatalogJobForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  const slug = await uniqueCatalogSlug(user.id, parsed.data.title, parsed.data.company);
  await prisma.catalogJob.create({
    data: {
      userId: user.id,
      slug,
      ...parsed.data,
    },
  });

  revalidateCatalogPaths(slug);
  return { success: true };
}

export async function updateCatalogJob(id: string, formData: FormData) {
  const user = await requireUser();
  const job = await prisma.catalogJob.findFirst({
    where: { id, userId: user.id },
  });
  if (!job) return { error: "Job not found." };

  const parsed = parseCatalogJobForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  await prisma.catalogJob.update({
    where: { id },
    data: parsed.data,
  });

  revalidateCatalogPaths(job.slug);
  return { success: true };
}

export async function deleteCatalogJob(id: string) {
  const user = await requireUser();
  const job = await prisma.catalogJob.findFirst({
    where: { id, userId: user.id },
  });
  if (!job) return { error: "Job not found." };

  await prisma.catalogJob.delete({ where: { id } });
  revalidateCatalogPaths(job.slug);
  return { success: true };
}
