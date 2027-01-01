import { prisma } from "@/lib/db";
import { seasonForDate, seasonsForYear } from "@/lib/game/calendar";
import { GAME } from "@/config/game";

export async function ensureSeasons() {
  const years: number[] = [GAME.seasonYear, GAME.seasonYear + 1];
  for (const year of years) {
    for (const season of seasonsForYear(year)) {
      await prisma.season.upsert({
        where: { year_quarter: { year: season.year, quarter: season.quarter } },
        update: { name: season.name, startsAt: season.startsAt, endsAt: season.endsAt },
        create: season,
      });
    }
  }
}

export async function seasonFor(date: Date) {
  const ref = seasonForDate(date);
  const existing = await prisma.season.findUnique({
    where: { year_quarter: { year: ref.year, quarter: ref.quarter } },
  });
  if (existing) return existing;
  return prisma.season.create({ data: ref });
}

export async function currentSeason(now = new Date()) {
  return seasonFor(now);
}
