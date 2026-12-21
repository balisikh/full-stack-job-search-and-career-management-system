import { extractTech } from "@/lib/tech";
import {
  isFullJobPosting,
  parseJobPostingLayout,
  postingSectionItems,
  postingSectionText,
} from "@/lib/job-posting-layout";

export type ApplicationRoleDetails = {
  summary: string;
  experience: string;
  skills: string[];
  duties: string[];
  responsibilities: string[];
  structured: boolean;
};

const SECTION_HEADERS = ["skills", "duties", "responsibilities"] as const;

function normalize(description: string) {
  return description.replace(/\r\n/g, "\n").trim();
}

function isSectionHeader(line: string) {
  return SECTION_HEADERS.includes(line.trim().toLowerCase() as (typeof SECTION_HEADERS)[number]);
}

function sectionItems(lines: string[], heading: string) {
  const start = lines.findIndex((line) => line.trim().toLowerCase() === heading);
  if (start < 0) return [];

  const items: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const trimmed = lines[index].trim();
    if (!trimmed) {
      if (items.length > 0) break;
      continue;
    }
    if (isSectionHeader(trimmed) || /^experience:\s*/i.test(trimmed)) break;
    items.push(trimmed.replace(/^[-*•]\s*/, "").trim());
  }
  return items.filter(Boolean);
}

export function parseApplicationRoleDetails(
  description: string | null | undefined,
): ApplicationRoleDetails {
  const text = normalize(description ?? "");
  if (!text) {
    return {
      summary: "",
      experience: "",
      skills: [],
      duties: [],
      responsibilities: [],
      structured: false,
    };
  }

  if (isFullJobPosting(text)) {
    const layout = parseJobPostingLayout(text);
    const roleText = postingSectionText(layout, ["The Role", "About the role"]);
    const lookingFor = postingSectionItems(layout, [
      "What we're looking for",
      "What we are looking for",
      "Requirements",
    ]);
    const duties = postingSectionItems(layout, ["Responsibilities", "Duties"]);
    const experienceMatch = text.match(/(\d+\+?\s*(?:\+|plus)?\s*years?[^\n.]*)/i);
    const skills = extractTech(text);
    const summary =
      roleText.split("\n").find((line) => line.trim())?.trim() ||
      layout.sections.flatMap((section) => section.blocks).find((block) => block.type === "paragraph")
        ?.text ||
      "";

    return {
      summary,
      experience: experienceMatch?.[1]?.trim() ?? "",
      skills,
      duties,
      responsibilities: lookingFor,
      structured: Boolean(summary || skills.length || duties.length || lookingFor.length),
    };
  }

  const lines = text.split("\n");
  const experienceLine = lines.find((line) => /^experience:\s*/i.test(line.trim()));
  const experience = experienceLine?.replace(/^experience:\s*/i, "").trim() ?? "";
  const skills = sectionItems(lines, "skills");
  const duties = sectionItems(lines, "duties");
  const responsibilities = sectionItems(lines, "responsibilities");
  const structured = Boolean(
    experience || skills.length > 0 || duties.length > 0 || responsibilities.length > 0,
  );

  const summaryLines: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^experience:\s*/i.test(trimmed) || isSectionHeader(trimmed)) break;
    summaryLines.push(line);
  }

  return {
    summary: summaryLines.join("\n").trim() || (structured ? "" : text),
    experience,
    skills,
    duties,
    responsibilities,
    structured,
  };
}

export function applicationRoleSummary(description: string | null | undefined) {
  const details = parseApplicationRoleDetails(description);
  return details.summary.split("\n").find((line) => line.trim())?.trim() ?? "";
}

export function splitRoleLines(value: string | null | undefined) {
  return (value ?? "")
    .split(/\r?\n/)
    .map((item) => item.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
}

export function formatApplicationRoleDescription(details: {
  summary?: string | null;
  experience?: string | null;
  skills?: string[];
  duties?: string[];
  responsibilities?: string[];
}) {
  const summary = details.summary?.trim() ?? "";
  const experience = details.experience?.trim() ?? "";
  const skills = details.skills ?? [];
  const duties = details.duties ?? [];
  const responsibilities = details.responsibilities ?? [];

  if (!summary && !experience && skills.length === 0 && duties.length === 0 && responsibilities.length === 0) {
    return "";
  }

  return [
    summary,
    experience ? `Experience: ${experience}` : "",
    skills.length > 0 ? ["Skills", ...skills.map((skill) => `- ${skill}`)].join("\n") : "",
    duties.length > 0 ? ["Duties", ...duties.map((duty) => `- ${duty}`)].join("\n") : "",
    responsibilities.length > 0
      ? ["Responsibilities", ...responsibilities.map((item) => `- ${item}`)].join("\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
