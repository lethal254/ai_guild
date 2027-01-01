import { GAME } from "@/config/game";
import { addWeeks, compareWeekKeys, seasonForDate, weekKey, weeksBetween } from "@/lib/game/calendar";

export type FreezeUse = {
  weekKey: string;
  seasonKey: string;
};

export type StreakResult = {
  currentStreak: number;
  longestStreak: number;
  lastActiveWeek: string | null;
  freezesToApply: FreezeUse[];
  freezesRemainingBySeason: Record<string, number>;
};

function seasonKeyForWeek(week: string): string {
  const monday = mondayOfWeek(week);
  const season = seasonForDate(monday);
  return `${season.year}-Q${season.quarter}`;
}

export function mondayOfWeek(week: string): Date {
  const [yearPart, weekPart] = week.split("-W");
  const year = Number(yearPart);
  const weekNum = Number(weekPart);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - day + 1 + (weekNum - 1) * 7);
  return monday;
}

export function evaluateStreak(input: {
  activeWeeks: string[];
  existingFreezes: FreezeUse[];
  now: Date;
}): StreakResult {
  const currentWeek = weekKey(input.now);
  const active = new Set(input.activeWeeks);
  const freezeWeeks = new Set(input.existingFreezes.map((item) => item.weekKey));
  const usedBySeason = new Map<string, number>();

  for (const freeze of input.existingFreezes) {
    usedBySeason.set(freeze.seasonKey, (usedBySeason.get(freeze.seasonKey) ?? 0) + 1);
  }

  const freezesToApply: FreezeUse[] = [];
  const sortedActive = [...active].sort(compareWeekKeys);
  const lastActiveWeek = sortedActive.at(-1) ?? null;

  if (sortedActive.length > 0) {
    const start = sortedActive[0];
    const lastCompleted = addWeeks(currentWeek, -1);
    for (const week of weeksBetween(start, lastCompleted)) {
      if (active.has(week) || freezeWeeks.has(week)) continue;
      const seasonKey = seasonKeyForWeek(week);
      const used = usedBySeason.get(seasonKey) ?? 0;
      if (used < GAME.streakFreezesPerSeason) {
        const freeze = { weekKey: week, seasonKey };
        freezesToApply.push(freeze);
        freezeWeeks.add(week);
        usedBySeason.set(seasonKey, used + 1);
      }
    }
  }

  const covered = new Set([...active, ...freezeWeeks]);
  let cursor = active.has(currentWeek) || freezeWeeks.has(currentWeek)
    ? currentWeek
    : addWeeks(currentWeek, -1);

  let currentStreak = 0;
  while (covered.has(cursor)) {
    currentStreak += 1;
    cursor = addWeeks(cursor, -1);
    if (currentStreak > 120) break;
  }

  let longestStreak = 0;
  let run = 0;
  if (sortedActive.length > 0) {
    const end = active.has(currentWeek) ? currentWeek : addWeeks(currentWeek, -1);
    for (const week of weeksBetween(sortedActive[0], end)) {
      if (covered.has(week)) {
        run += 1;
        longestStreak = Math.max(longestStreak, run);
      } else {
        run = 0;
      }
    }
  }

  const seasonKeys = new Set([
    ...[...usedBySeason.keys()],
    seasonKeyForWeek(currentWeek),
  ]);
  const freezesRemainingBySeason: Record<string, number> = {};
  for (const key of seasonKeys) {
    freezesRemainingBySeason[key] = Math.max(
      0,
      GAME.streakFreezesPerSeason - (usedBySeason.get(key) ?? 0),
    );
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    lastActiveWeek,
    freezesToApply,
    freezesRemainingBySeason,
  };
}

export function currentSeasonKey(now: Date): string {
  const season = seasonForDate(now);
  return `${season.year}-Q${season.quarter}`;
}
