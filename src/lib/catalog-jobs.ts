import type { CatalogJob, EmploymentType, Workplace } from "@prisma/client";
import { EMPLOYMENT_TYPES, WORKPLACES } from "@/lib/constants";
import type { WebJob } from "@/lib/web-jobs";

export function pipelineJobKey(company: string, title: string) {
  return `${company.trim().toLowerCase()}::${title.trim().toLowerCase()}`;
}

export function catalogJobSlug(title: string, company: string) {
  const base = `${title} ${company}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `mine-${base || "job"}`;
}

export function splitList(value: string, separator: RegExp) {
  return value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function catalogJobToWebJob(job: CatalogJob): WebJob {
  return {
    slug: job.slug,
    title: job.title,
    company: job.company,
    location: job.location,
    workplace: job.workplace,
    employmentType: job.employmentType,
    salaryNotes: job.salaryNotes,
    experience: job.experience,
    skills: job.skills,
    duties: job.duties,
    responsibilities: job.responsibilities,
    summary: job.summary,
    applyUrl: job.applyUrl,
  };
}

export function parseCatalogJobForm(formData: FormData) {
  const title = formData.get("title")?.toString().trim() ?? "";
  const company = formData.get("company")?.toString().trim() ?? "";
  const location = formData.get("location")?.toString().trim() ?? "";
  const workplace = formData.get("workplace")?.toString() ?? "";
  const employmentType = formData.get("employmentType")?.toString() ?? "";
  const salaryNotes = formData.get("salaryNotes")?.toString().trim() ?? "";
  const experience = formData.get("experience")?.toString().trim() ?? "";
  const summary = formData.get("summary")?.toString().trim() ?? "";
  const applyUrl = formData.get("applyUrl")?.toString().trim() ?? "";
  const skills = splitList(formData.get("skills")?.toString() ?? "", /,/);
  const duties = splitList(formData.get("duties")?.toString() ?? "", /\r?\n/);
  const responsibilities = splitList(formData.get("responsibilities")?.toString() ?? "", /\r?\n/);

  if (!title || !company || !location || !salaryNotes || !experience || !summary) {
    return { error: "Title, company, location, salary, experience, and summary are required." };
  }
  if (!WORKPLACES.includes(workplace as Workplace)) {
    return { error: "Choose a workplace." };
  }
  if (!EMPLOYMENT_TYPES.includes(employmentType as EmploymentType)) {
    return { error: "Choose an employment type." };
  }
  if (skills.length === 0 || duties.length === 0 || responsibilities.length === 0) {
    return { error: "Add at least one skill, duty, and responsibility." };
  }
  try {
    const url = new URL(applyUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return { error: "Apply link must start with http:// or https://." };
    }
  } catch {
    return { error: "Apply link must be a valid URL." };
  }

  return {
    data: {
      title,
      company,
      location,
      workplace: workplace as Workplace,
      employmentType: employmentType as EmploymentType,
      salaryNotes,
      experience,
      skills,
      duties,
      responsibilities,
      summary,
      applyUrl,
    },
  };
}
