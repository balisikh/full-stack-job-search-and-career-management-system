const UK_ZONE = "Europe/London";

export function londonDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: UK_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addDaysToKey(key: string, days: number) {
  const [year, month, day] = key.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

export function startOfLondonWeek(reference = new Date()) {
  const key = londonDateKey(reference);
  const weekday = new Intl.DateTimeFormat("en-GB", {
    timeZone: UK_ZONE,
    weekday: "short",
  }).format(reference);
  const offset = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[weekday] ?? 0;
  return addDaysToKey(key, -offset);
}

export function weekKeys(weekStart: string) {
  return Array.from({ length: 7 }, (_, index) => addDaysToKey(weekStart, index));
}

export function londonWeekday(date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: UK_ZONE,
    weekday: "short",
  }).format(date);
}

export function londonHour(date = new Date()) {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: UK_ZONE,
      hour: "numeric",
      hourCycle: "h23",
    }).format(date),
  );
}

export function formatLondonDay(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
