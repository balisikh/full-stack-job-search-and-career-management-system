export type ApplicationSource = "COMPANY_SITE" | "LINKEDIN" | "REFERRAL" | "OTHER";

export const APPLICATION_SOURCES: ApplicationSource[] = [
  "COMPANY_SITE",
  "LINKEDIN",
  "REFERRAL",
  "OTHER",
];

export const APPLICATION_SOURCE_LABELS: Record<ApplicationSource, string> = {
  COMPANY_SITE: "Company site",
  LINKEDIN: "LinkedIn",
  REFERRAL: "Referral",
  OTHER: "Other",
};

export function inferApplicationSource(jobUrl: string | null | undefined): ApplicationSource | null {
  const value = jobUrl?.trim();
  if (!value) return null;
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (host.includes("linkedin.")) return "LINKEDIN";
    return host ? "COMPANY_SITE" : null;
  } catch {
    return null;
  }
}
