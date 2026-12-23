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

export function isLondonDateKey(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function startOfLondonDay(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  const utcMidnight = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
  if (londonDateKey(utcMidnight) === key && londonHour(utcMidnight) === 0) {
    return utcMidnight;
  }

  const bstMidnight = new Date(Date.UTC(year, month - 1, day - 1, 23, 0, 0));
  if (londonDateKey(bstMidnight) === key && londonHour(bstMidnight) === 0) {
    return bstMidnight;
  }

  return utcMidnight;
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

export function startOfLondonMonth(reference = new Date()) {
  return `${londonDateKey(reference).slice(0, 7)}-01`;
}

export function monthStartFromParam(value: string | undefined, reference = new Date()) {
  if (value && /^\d{4}-\d{2}$/.test(value)) return `${value}-01`;
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value.slice(0, 7)}-01`;
  return startOfLondonMonth(reference);
}

export function addMonthsToKey(monthStart: string, months: number) {
  const [year, month] = monthStart.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1 + months, 1));
  return utc.toISOString().slice(0, 10);
}

export function londonWeekdayFromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}

export function monthGridKeys(monthStart: string) {
  const weekdayOffset = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 } as const;
  const startOffset = weekdayOffset[londonWeekdayFromKey(monthStart) as keyof typeof weekdayOffset] ?? 0;
  const gridStart = addDaysToKey(monthStart, -startOffset);
  const nextMonth = addMonthsToKey(monthStart, 1);
  const lastDay = addDaysToKey(nextMonth, -1);
  const endOffset = weekdayOffset[londonWeekdayFromKey(lastDay) as keyof typeof weekdayOffset] ?? 0;
  const gridEnd = addDaysToKey(lastDay, 6 - endOffset);
  const keys: string[] = [];
  for (let key = gridStart; key <= gridEnd; key = addDaysToKey(key, 1)) {
    keys.push(key);
  }
  return keys;
}

export function formatLondonMonth(monthStart: string) {
  const [year, month] = monthStart.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1, 12)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatLondonDayNumber(key: string) {
  return String(Number(key.slice(8, 10)));
}
