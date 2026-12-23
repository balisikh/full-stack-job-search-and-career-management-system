export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function assessmentDisplayName(type?: string | null) {
  return type?.trim() || "Assessment";
}

export function assessmentEventLabel(app: {
  title: string;
  company: { name: string };
  assessmentType?: string | null;
}) {
  return `${assessmentDisplayName(app.assessmentType)}: ${app.title} · ${app.company.name}`;
}
