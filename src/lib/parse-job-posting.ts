export type ParsedJobPosting = {
  title: string;
  company: string;
  description: string;
  location: string;
};

function normalize(text: string): string {
  return text.replace(/\r\n/g, "\n").trim();
}

function parseLabeledLine(lines: string[], keys: string[]): string {
  for (const line of lines.slice(0, 20)) {
    const match = line.match(/^([^:]{2,40}):\s*(.+)$/i);
    if (!match) continue;
    const label = match[1].toLowerCase();
    if (keys.some((k) => label.includes(k))) {
      return match[2].trim();
    }
  }
  return "";
}

export function parseJobPostingHeuristic(raw: string): ParsedJobPosting {
  const text = normalize(raw);
  if (!text) {
    return { title: "", company: "", description: "", location: "" };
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

  const location = parseLabeledLine(lines, ["location", "city", "office"]);

  const descriptionStart = title === firstLine ? 1 : 0;
  const description = lines.slice(descriptionStart).join("\n").trim();

  return {
    title,
    company,
    location,
    description: description || text,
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
              "Extract job posting fields as JSON with keys title, company, description, location. Use empty strings when unknown. Do not invent data.",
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
      description: parsed.description?.trim() || heuristic.description,
    };
  } catch {
    return heuristic;
  }
}