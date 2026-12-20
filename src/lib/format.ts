const UK_LOCALE = "en-GB";
const UK_ZONE = "Europe/London";

export function formatUkDate(date: Date) {
  return date.toLocaleDateString(UK_LOCALE, { timeZone: UK_ZONE });
}

export function formatUkDateTime(date: Date) {
  return date.toLocaleString(UK_LOCALE, {
    timeZone: UK_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function toDatetimeLocal(date?: Date | null) {
  if (!date) return "";
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
