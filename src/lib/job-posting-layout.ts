export type JobPostingBlock =
  | { type: "paragraph"; text: string }
  | { type: "item"; text: string }
  | { type: "meta"; label: string; value: string };

export type JobPostingSection = {
  heading: string;
  blocks: JobPostingBlock[];
};

export type JobPostingLayout = {
  fullPosting: boolean;
  location: string;
  reportingTo: string;
  sections: JobPostingSection[];
};

const FULL_POSTING_HEADINGS = [
  "about the job",
  "the role",
  "about the role",
  "key achievements",
  "what we're looking for",
  "what we are looking for",
  "our recruitment process",
  "perks of the job",
  "equal opportunity employer",
];

function normalize(text: string) {
  return text.replace(/\r\n/g, "\n").trim();
}

export function headingKey(line: string) {
  return line.replace(/[:\-–—]+$/, "").trim().toLowerCase();
}

function isMetaLine(line: string) {
  return /^(location|reporting to|salary|workplace)\s*:/i.test(line.trim());
}

export function isSectionHeading(line: string) {
  const trimmed = line.trim();
  if (!trimmed || isMetaLine(trimmed) || /^[-*•🏆]/.test(trimmed)) return false;
  const key = headingKey(trimmed);
  if (FULL_POSTING_HEADINGS.includes(key)) return true;
  if (["responsibilities", "duties", "skills", "requirements", "benefits"].includes(key)) {
    return true;
  }
  if (/^about\s+\S+/i.test(trimmed) && trimmed.length < 80) return true;
  if (/code of conduct$/i.test(key)) return true;
  return trimmed.endsWith(":") && trimmed.length < 60 && !trimmed.includes(". ");
}

export function isFullJobPosting(text: string | null | undefined) {
  const lines = normalize(text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.some((line) => {
    const key = headingKey(line);
    return (
      FULL_POSTING_HEADINGS.includes(key) ||
      (/^about\s+\S+/i.test(line) && key !== "about the role") ||
      /code of conduct$/i.test(key)
    );
  });
}

function blockFromLine(line: string): JobPostingBlock {
  const trimmed = line.trim();
  const meta = trimmed.match(/^(Location|Reporting to|Salary|Workplace)\s*:\s*(.+)$/i);
  if (meta) {
    return { type: "meta", label: meta[1], value: meta[2].trim() };
  }
  if (/^[-*•🏆]/.test(trimmed) || /^[A-Z][^:]{1,40}:\s+\S/.test(trimmed)) {
    return { type: "item", text: trimmed.replace(/^[-*•]\s*/, "") };
  }
  return { type: "paragraph", text: trimmed };
}

export function parseJobPostingLayout(text: string | null | undefined): JobPostingLayout {
  const normalized = normalize(text ?? "");
  if (!normalized) {
    return { fullPosting: false, location: "", reportingTo: "", sections: [] };
  }

  const lines = normalized.split("\n");
  const sections: JobPostingSection[] = [];
  let current: JobPostingSection = { heading: "About the job", blocks: [] };
  let location = "";
  let reportingTo = "";

  const pushCurrent = () => {
    if (current.heading || current.blocks.length > 0) {
      sections.push(current);
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const locationMatch = line.match(/^Location\s*:\s*(.+)$/i);
    if (locationMatch) {
      location = locationMatch[1].trim();
      current.blocks.push({ type: "meta", label: "Location", value: location });
      continue;
    }
    const reportingMatch = line.match(/^Reporting to\s*:\s*(.+)$/i);
    if (reportingMatch) {
      reportingTo = reportingMatch[1].trim();
      current.blocks.push({ type: "meta", label: "Reporting to", value: reportingTo });
      continue;
    }

    if (isSectionHeading(line)) {
      if (current.blocks.length > 0 || current.heading !== "About the job") {
        pushCurrent();
      }
      current = { heading: line.replace(/[:\-–—]+$/, "").trim(), blocks: [] };
      continue;
    }

    current.blocks.push(blockFromLine(line));
  }
  pushCurrent();

  return {
    fullPosting: isFullJobPosting(normalized),
    location,
    reportingTo,
    sections: sections.filter((section) => section.heading || section.blocks.length > 0),
  };
}

export function postingSectionText(layout: JobPostingLayout, headings: string[]) {
  const wanted = headings.map((heading) => heading.toLowerCase());
  const section = layout.sections.find((item) => wanted.includes(item.heading.toLowerCase()));
  return (
    section?.blocks
      .map((block) => (block.type === "meta" ? `${block.label}: ${block.value}` : block.text))
      .join("\n")
      .trim() ?? ""
  );
}

export function postingSectionItems(layout: JobPostingLayout, headings: string[]) {
  const wanted = headings.map((heading) => heading.toLowerCase());
  const section = layout.sections.find((item) => wanted.includes(item.heading.toLowerCase()));
  return (
    section?.blocks
      .filter((block) => block.type === "item" || block.type === "paragraph")
      .map((block) => block.text)
      .filter(Boolean) ?? []
  );
}
