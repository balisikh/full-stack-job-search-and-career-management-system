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
