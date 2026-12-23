"use server";

import { revalidatePath } from "next/cache";
import type {
  ApplicationStatus,
  EmploymentType,
  Sponsorship,
  Workplace,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { findOrCreateCompany } from "@/lib/companies";
import { applyProfileDefaults } from "@/lib/profile-defaults";
import { parseCsv } from "@/lib/csv";
import { salaryFieldsFromForm } from "@/lib/salary";
import { syncApplicationDeadlineReminders } from "@/lib/auto-reminders";
import { isHttpUrl } from "@/lib/assessment";
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPES,
  SPONSORSHIP_LABELS,
  SPONSORSHIP_OPTIONS,
  WORKPLACE_LABELS,
  WORKPLACES,
} from "@/lib/constants";

function headerIndex(headers: string[], name: string) {
  return headers.findIndex((header) => header.trim().toLowerCase() === name.toLowerCase());
}

function cell(row: string[], index: number) {
  return index >= 0 ? (row[index] ?? "").trim() : "";
}

function parseDate(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseStatus(value: string): ApplicationStatus {
  const upper = value.toUpperCase().replaceAll(" ", "_");
  if (APPLICATION_STATUSES.includes(upper as ApplicationStatus)) {
    return upper as ApplicationStatus;
  }
  const match = APPLICATION_STATUSES.find(
    (status) => APPLICATION_STATUS_LABELS[status].toLowerCase() === value.toLowerCase(),
  );
  return match ?? "SAVED";
}

function parseEnum<T extends string>(
  value: string,
  options: T[],
  labels: Record<T, string>,
): T | null {
  if (!value) return null;
  const upper = value.toUpperCase().replaceAll(" ", "_").replaceAll("-", "_");
  if (options.includes(upper as T)) return upper as T;
  return options.find((option) => labels[option].toLowerCase() === value.toLowerCase()) ?? null;
}

export async function importApplicationsCsv(formData: FormData) {
  const user = await requireUser();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose a CSV file exported from Career Compass." };
  }
  if (file.size > 1_000_000) {
    return { error: "CSV files must be under 1 MB." };
  }

  const rows = parseCsv(await file.text());
  if (rows.length < 2) {
    return { error: "The CSV needs a header row and at least one application." };
  }

  const headers = rows[0].map((header) => header.trim());
  const roleIndex = headerIndex(headers, "Role");
  const companyIndex = headerIndex(headers, "Company");
  if (roleIndex < 0 || companyIndex < 0) {
    return { error: "The CSV must include Role and Company columns." };
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: {
      noticePeriod: true,
      sponsorship: true,
      rightToWork: true,
      commute: true,
    },
  });

  let created = 0;
  let skipped = 0;

  for (const row of rows.slice(1)) {
    const title = cell(row, roleIndex);
    const companyName = cell(row, companyIndex);
    if (!title || !companyName) {
      skipped += 1;
      continue;
    }

    const company = await findOrCreateCompany(user.id, companyName);
    const existing = await prisma.application.findFirst({
      where: {
        userId: user.id,
        companyId: company.id,
        title: { equals: title, mode: "insensitive" },
      },
    });
    if (existing) {
      skipped += 1;
      continue;
    }

    const status = parseStatus(cell(row, headerIndex(headers, "Status")));
    const appliedAt = parseDate(cell(row, headerIndex(headers, "Applied")));
    const rightToWorkValue = cell(row, headerIndex(headers, "Right to work")).toLowerCase();
    const ukDefaults = applyProfileDefaults(
      {
        noticePeriod: cell(row, headerIndex(headers, "Notice period")) || null,
        sponsorship: parseEnum(
          cell(row, headerIndex(headers, "Sponsorship")),
          SPONSORSHIP_OPTIONS,
          SPONSORSHIP_LABELS,
        ) as Sponsorship | null,
        rightToWork:
          rightToWorkValue === "confirmed"
            ? true
            : rightToWorkValue === "not confirmed"
              ? false
              : null,
        commute: cell(row, headerIndex(headers, "Commute")) || null,
      },
      profile,
    );

    const offerDeadline = parseDate(cell(row, headerIndex(headers, "Offer deadline")));
    const assessmentDeadline = parseDate(cell(row, headerIndex(headers, "Assessment deadline")));
    const assessmentType = cell(row, headerIndex(headers, "Assessment type")) || null;
    const assessmentUrlValue = cell(row, headerIndex(headers, "Assessment URL"));
    const assessmentUrl = assessmentUrlValue && isHttpUrl(assessmentUrlValue) ? assessmentUrlValue : null;
    const assessmentNotes = cell(row, headerIndex(headers, "Assessment notes")) || null;
    const createdApp = await prisma.application.create({
      data: {
        userId: user.id,
        companyId: company.id,
        title,
        status,
        appliedAt: status === "SAVED" ? appliedAt : appliedAt ?? new Date(),
        location: cell(row, headerIndex(headers, "Location")) || null,
        ...salaryFieldsFromForm({
          salaryNotes: cell(row, headerIndex(headers, "Salary notes")) || null,
          salaryMin: cell(row, headerIndex(headers, "Salary min")) || null,
          salaryMax: cell(row, headerIndex(headers, "Salary max")) || null,
          salaryExpected: cell(row, headerIndex(headers, "Expected salary")) || null,
          offerSalary: cell(row, headerIndex(headers, "Offer salary")) || null,
          offerSalaryAmount: cell(row, headerIndex(headers, "Offer salary amount")) || null,
        }),
        employmentType: parseEnum(
          cell(row, headerIndex(headers, "Employment type")),
          EMPLOYMENT_TYPES,
          EMPLOYMENT_TYPE_LABELS,
        ) as EmploymentType | null,
        workplace: parseEnum(
          cell(row, headerIndex(headers, "Workplace")),
          WORKPLACES,
          WORKPLACE_LABELS,
        ) as Workplace | null,
        noticePeriod: ukDefaults.noticePeriod,
        sponsorship: ukDefaults.sponsorship,
        rightToWork: ukDefaults.rightToWork,
        commute: ukDefaults.commute,
        offerDeadline,
        assessmentDeadline,
        assessmentType,
        assessmentUrl,
        assessmentNotes,
        offerNotes: cell(row, headerIndex(headers, "Offer notes")) || null,
        followUpAt: parseDate(cell(row, headerIndex(headers, "Follow-up"))),
        jobUrl: cell(row, headerIndex(headers, "Job URL")) || null,
        statusChanges: { create: { toStatus: status } },
      },
    });
    await syncApplicationDeadlineReminders({
      userId: user.id,
      applicationId: createdApp.id,
      title,
      companyName: company.name,
      offerDeadline,
      assessmentDeadline,
      assessmentType,
    });
    created += 1;
  }

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/offers");
  revalidatePath("/companies");

  return {
    success: true,
    message: `Imported ${created} application${created === 1 ? "" : "s"}. Skipped ${skipped}.`,
  };
}
