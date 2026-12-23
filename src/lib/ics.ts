function icsStamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsEscape(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
}

export type CalendarDownloadEvent = {
  uid: string;
  start: Date;
  summary: string;
  description?: string;
  location?: string;
};

export function toIcs(events: CalendarDownloadEvent[]) {
  const stamp = icsStamp(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Career Compass//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const event of events) {
    const end = new Date(event.start.getTime() + 60 * 60 * 1000);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${icsEscape(event.uid)}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsStamp(event.start)}`,
      `DTEND:${icsStamp(end)}`,
      `SUMMARY:${icsEscape(event.summary)}`,
    );
    if (event.location) {
      lines.push(`LOCATION:${icsEscape(event.location)}`);
    }
    if (event.description) {
      lines.push(`DESCRIPTION:${icsEscape(event.description)}`);
    }
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
