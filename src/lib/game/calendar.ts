import { GAME } from "@/config/game";

export type SeasonRef = {
  year: number;
  quarter: number;
  name: string;
  startsAt: Date;
  endsAt: Date;
};

export function quarterForDate(date: Date): number {
  return Math.floor(date.getUTCMonth() / 3) + 1;
}

export function seasonBounds(year: number, quarter: number): SeasonRef {
  const startMonth = (quarter - 1) * 3;
  const startsAt = new Date(Date.UTC(year, startMonth, 1, 0, 0, 0));
  const endsAt = new Date(Date.UTC(year, startMonth + 3, 1, 0, 0, 0) - 1);
  return {
    year,
    quarter,
    name: `${year} Q${quarter}`,
    startsAt,
    endsAt,
  };
}

export function seasonForDate(date: Date): SeasonRef {
  return seasonBounds(date.getUTCFullYear(), quarterForDate(date));
}

export function seasonsForYear(year: number = GAME.seasonYear): SeasonRef[] {
  return [1, 2, 3, 4].map((quarter) => seasonBounds(year, quarter));
}

/** ISO week key in UTC, e.g. 2027-W01. */
export function weekKey(date: Date): string {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function addWeeks(week: string, delta: number): string {
  const [yearPart, weekPart] = week.split("-W");
  const year = Number(yearPart);
  const weekNum = Number(weekPart);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - day + 1 + (weekNum - 1) * 7 + delta * 7);
  return weekKey(monday);
}

export function compareWeekKeys(a: string, b: string): number {
  return a.localeCompare(b);
}

export function weeksBetween(start: string, end: string): string[] {
  const weeks: string[] = [];
  let cursor = start;
  while (compareWeekKeys(cursor, end) <= 0) {
    weeks.push(cursor);
    cursor = addWeeks(cursor, 1);
    if (weeks.length > 120) break;
  }
  return weeks;
}

export function isRookie(joinedAt: Date, now: Date, seasonStartsAt: Date): boolean {
  const windowMs = GAME.rookieWindowDays * 86400000;
  return joinedAt >= seasonStartsAt || now.getTime() - joinedAt.getTime() <= windowMs;
}
