import { prisma } from "@/lib/db";
import { currentSeason } from "@/lib/guild/seasons";
import { isRookie } from "@/lib/game/calendar";
import { rankForXp } from "@/lib/game/ranks";
import { rankDisplayName } from "@/lib/pirate/display";

export type BoardRow = {
  userId: string;
  name: string;
  title: string | null;
  score: number;
  rankName: string;
  lifetimeXp: number;
};

export async function getLeaderboards(now = new Date()) {
  const season = await currentSeason(now);
  const users = await prisma.user.findMany({
    where: { showOnLeaderboard: true },
    select: {
      id: true,
      name: true,
      title: true,
      lifetimeXp: true,
      joinedAt: true,
    },
  });

  const seasonXp = await prisma.xpEvent.groupBy({
    by: ["userId"],
    where: { seasonId: season.id },
    _sum: { amount: true },
  });
  const seasonMap = new Map(seasonXp.map((row) => [row.userId, row._sum.amount ?? 0]));

  const kudos = await prisma.kudos.groupBy({
    by: ["toUserId"],
    where: { seasonId: season.id },
    _count: { _all: true },
  });
  const kudosMap = new Map(kudos.map((row) => [row.toUserId, row._count._all]));

  const toRow = (user: (typeof users)[number], score: number): BoardRow => ({
    userId: user.id,
    name: user.name,
    title: user.title,
    score,
    rankName: rankDisplayName(rankForXp(user.lifetimeXp)),
    lifetimeXp: user.lifetimeXp,
  });

  const byScore = (rows: BoardRow[]) =>
    rows.filter((row) => row.score > 0).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const weeksUntilPort = Math.max(
    0,
    Math.ceil((season.endsAt.getTime() - now.getTime()) / (7 * 86400000)),
  );

  return {
    season,
    weeksUntilPort,
    seasonBoard: byScore(users.map((user) => toRow(user, seasonMap.get(user.id) ?? 0))),
    allTimeBoard: byScore(users.map((user) => toRow(user, user.lifetimeXp))),
    rookieBoard: byScore(
      users
        .filter((user) => isRookie(user.joinedAt, now, season.startsAt))
        .map((user) => toRow(user, seasonMap.get(user.id) ?? 0)),
    ),
    helpfulBoard: byScore(users.map((user) => toRow(user, kudosMap.get(user.id) ?? 0))),
  };
}
