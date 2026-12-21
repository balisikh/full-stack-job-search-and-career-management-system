import { formatApplicationRoleDescription } from "@/lib/application-role";
import { isFullJobPosting } from "@/lib/job-posting-layout";
import { extractTech } from "@/lib/tech";

export type ParsedJobPosting = {
  title: string;
  company: string;
  description: string;
  location: string;
  salaryNotes: string;
  workplace: string;
  jobUrl: string;
};

function normalize(text: string): string {
  return text.replace(/\r\n/g, "\n").trim();
}

function parseLabeledLine(lines: string[], keys: string[]): string {
  for (const line of lines.slice(0, 30)) {
    const match = line.match(/^([^:]{2,40}):\s*(.+)$/i);
    if (!match) continue;
    const label = match[1].toLowerCase();
    if (keys.some((k) => label.includes(k))) {
      return match[2].trim();
    }
  }
  return "";
}

function headingKey(line: string) {
  return line.replace(/[:\-]+$/, "").trim().toLowerCase();
}

function collectSection(lines: string[], headings: string[]) {
  const start = lines.findIndex((line) => headings.includes(headingKey(line)));
  if (start < 0) return [];

  const items: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const trimmed = lines[index].trim();
    if (!trimmed) {
      if (items.length > 0) break;
      continue;
    }
    const key = headingKey(trimmed);
    if (
      [
        "skills",
        "requirements",
        "duties",
        "responsibilities",
        "experience",
        "about the role",
        "what you'll do",
        "you will",
      ].includes(key)
    ) {
      break;
    }
    items.push(trimmed.replace(/^[-*•]\s*/, "").trim());
  }
  return items.filter(Boolean);
}

function extractExperience(text: string, lines: string[]) {
  const labeled = parseLabeledLine(lines, ["experience"]);
  if (labeled) return labeled;
  const match = text.match(/(\d+\+?\s*(?:\+|plus)?\s*years?[^\n.]*)/i);
  return match?.[1]?.trim() ?? "";
}

function extractSalary(text: string, lines: string[]) {
  const labeled = parseLabeledLine(lines, ["salary", "pay", "compensation"]);
  if (labeled) return labeled;
  const match = text.match(/£\s?\d[\d,]*(?:\s*[–-]\s*£?\s?\d[\d,]*)?/);
  return match?.[0]?.replace(/\s+/g, " ").trim() ?? "";
}

function extractWorkplace(text: string) {
  if (/\bhybrid\b/i.test(text)) return "HYBRID";
  if (/\bremote\b/i.test(text)) return "REMOTE";
  if (/\bon[- ]?site\b|\boffice[- ]based\b/i.test(text)) return "ONSITE";
  return "";
}

function extractJobUrl(text: string) {
  const match = text.match(/https?:\/\/[^\s)]+/i);
  return match?.[0] ?? "";
}

export function structureJobPostingDescription(raw: string) {
  const text = normalize(raw);
  if (!text) return "";
  if (isFullJobPosting(text)) return text;

  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const skills = [
    ...collectSection(lines, ["skills", "requirements", "tech stack", "technologies"]),
    ...extractTech(text),
  ].filter((skill, index, all) => all.findIndex((item) => item.toLowerCase() === skill.toLowerCase()) === index);
  const duties = collectSection(lines, ["duties", "what you'll do", "you will", "the role", "about the role"]);
  const responsibilities = collectSection(lines, ["responsibilities"]);
  const bullets = lines
    .filter((line) => /^[-*•]\s+/.test(line))
    .map((line) => line.replace(/^[-*•]\s*/, "").trim());
  const experience = extractExperience(text, lines);
  const summary =
    lines.find((line) => !/^[-*•]/.test(line) && !headingKey(line).includes("skill") && line.length > 40) ??
    lines[0] ??
    "";

  if (skills.length === 0 && duties.length === 0 && responsibilities.length === 0 && !experience) {
    return text;
  }

  return formatApplicationRoleDescription({
    summary,
    experience,
    skills: skills.slice(0, 12),
    duties: (duties.length > 0 ? duties : bullets).slice(0, 8),
    responsibilities: responsibilities.slice(0, 8),
  });
}

export function parseJobPostingHeuristic(raw: string): ParsedJobPosting {
  const text = normalize(raw);
  if (!text) {
    return {
      title: "",
      company: "",
      description: "",
      location: "",
      salaryNotes: "",
      workplace: "",
      jobUrl: "",
    };
  }

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const firstLine = lines[0] ?? "";

  let title = "";
  let company = "";

  const atMatch = firstLine.match(/^(.+?)\s+at\s+(.+)$/i);
  const pipeMatch = firstLine.match(/^(.+?)\s*[|–—-]\s*(.+)$/);
  const dashMatch =
    !pipeMatch && firstLine.length < 120
      ? firstLine.match(/^(.+?)\s+-\s+(.+)$/)
      : null;

  if (atMatch) {
    title = atMatch[1].trim();
    company = atMatch[2].trim();
  } else if (pipeMatch) {
    title = pipeMatch[1].trim();
    company = pipeMatch[2].trim();
  } else if (dashMatch) {
    title = dashMatch[1].trim();
    company = dashMatch[2].trim();
  } else {
    title = firstLine.length <= 100 ? firstLine : "";
  }

  if (!company) {
    company = parseLabeledLine(lines, ["company", "employer", "organization"]);
  }
  if (!company) {
    const about = lines.find((line) => /^about\s+(?!the\s+(job|role)\b).+/i.test(line));
    company = about?.replace(/^about\s+/i, "").trim() ?? "";
  }
  if (!title || /^about the job$/i.test(title)) {
    const roleLine = lines.find((line) => /\bas\s+[A-Z][^.]{3,80}\s+for\s+/i.test(line));
    const roleMatch = roleLine?.match(/\bas\s+([^.]{3,80}?)\s+for\s+/i);
    title = roleMatch?.[1]?.trim() || title;
  }

  const location = parseLabeledLine(lines, ["location", "city", "office"]);
  const descriptionStart = title === firstLine ? 1 : 0;
  const description = lines.slice(descriptionStart).join("\n").trim();

  return {
    title,
    company,
    location,
    salaryNotes: extractSalary(text, lines),
    workplace: extractWorkplace(text),
    jobUrl: extractJobUrl(text),
    description: isFullJobPosting(text)
      ? text
      : structureJobPostingDescription(description || text),
  };
}

export async function parseJobPosting(raw: string): Promise<ParsedJobPosting> {
  const heuristic = parseJobPostingHeuristic(raw);
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || raw.length < 40) {
    return heuristic;
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Extract job posting fields as JSON with keys title, company, description, location, salaryNotes, workplace, jobUrl. Use empty strings when unknown. Do not invent data.",
          },
          { role: "user", content: raw.slice(0, 12000) },
        ],
      }),
    });

    if (!res.ok) return heuristic;

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return heuristic;

    const parsed = JSON.parse(content) as Partial<ParsedJobPosting>;
    return {
      title: parsed.title?.trim() || heuristic.title,
      company: parsed.company?.trim() || heuristic.company,
      location: parsed.location?.trim() || heuristic.location,
      salaryNotes: parsed.salaryNotes?.trim() || heuristic.salaryNotes,
      workplace: parsed.workplace?.trim() || heuristic.workplace,
      jobUrl: parsed.jobUrl?.trim() || heuristic.jobUrl,
      description: structureJobPostingDescription(
        parsed.description?.trim() || heuristic.description,
      ),
    };
  } catch {
    return heuristic;
  }
}
