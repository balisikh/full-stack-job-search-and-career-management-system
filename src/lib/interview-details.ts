export function parseMeetingUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function interviewPlaceParts(interview: {
  interviewer?: string | null;
  location?: string | null;
  meetingUrl?: string | null;
}) {
  return [interview.interviewer, interview.location, interview.meetingUrl].filter(
    (part): part is string => Boolean(part?.trim()),
  );
}
