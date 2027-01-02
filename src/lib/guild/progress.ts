import { prisma } from "@/lib/db";
import { GAME } from "@/config/game";
import { badgesEarned } from "@/lib/game/badges";
import { currentSeasonKey, evaluateStreak } from "@/lib/game/streaks";
import { seasonForDate, weekKey } from "@/lib/game/calendar";
import type { ActivityType } from "@/lib/game/types";

export async function reconcileMemberProgress(userId: string, now = new Date()) {
  const [claims, freezes, kudosGiven, user] = await Promise.all([
    prisma.activityClaim.findMany({
      where: { userId, status: "APPROVED" },
      select: { type: true, weekKey: true, occurredOn: true },
    }),
    prisma.streakFreezeUse.findMany({
      where: { userId },
      include: { season: true },
    }),
    prisma.kudos.count({ where: { fromUserId: userId } }),
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
  ]);

  const evaluation = evaluateStreak({
    activeWeeks: claims.map((claim) => claim.weekKey),
    existingFreezes: freezes.map((freeze) => ({
      weekKey: freeze.weekKey,
      seasonKey: `${freeze.season.year}-Q${freeze.season.quarter}`,
    })),
    now,
  });

  for (const freeze of evaluation.freezesToApply) {
    const [yearPart, quarterPart] = freeze.seasonKey.split("-Q");
    const season = await prisma.season.findUnique({
      where: { year_quarter: { year: Number(yearPart), quarter: Number(quarterPart) } },
    });
    if (!season) continue;
    await prisma.streakFreezeUse.upsert({
      where: { userId_weekKey: { userId, weekKey: freeze.weekKey } },
      update: {},
      create: { userId, seasonId: season.id, weekKey: freeze.weekKey },
    });
  }

  await prisma.streakState.upsert({
    where: { userId },
    update: {
      currentStreak: evaluation.currentStreak,
      longestStreak: evaluation.longestStreak,
      lastActiveWeek: evaluation.lastActiveWeek,
    },
    create: {
      userId,
      currentStreak: evaluation.currentStreak,
      longestStreak: evaluation.longestStreak,
      lastActiveWeek: evaluation.lastActiveWeek,
    },
  });

  const owned = await prisma.userBadge.findMany({
    where: { userId },
    include: { badge: true },
  });
  const approvedTypes = claims.map((claim) => claim.type as ActivityType);
  const newSlugs = badgesEarned({
    approvedTypes,
    helpCount: approvedTypes.filter((type) => type === "HELP_PEER_REVIEW").length,
    kudosGiven,
    currentStreak: evaluation.currentStreak,
    lifetimeXp: user.lifetimeXp,
    ownedSlugs: owned.map((item) => item.badge.slug),
  });

  const awarded = [];
  for (const slug of newSlugs) {
    const badge = await prisma.badge.findUnique({ where: { slug } });
    if (!badge) continue;
    await prisma.userBadge.createMany({
      data: [{ userId, badgeId: badge.id }],
      skipDuplicates: true,
    });
    awarded.push(badge);
  }

  const seasonKey = currentSeasonKey(now);
  return {
    streak: evaluation.currentStreak,
    longestStreak: evaluation.longestStreak,
    freezesRemaining: evaluation.freezesRemainingBySeason[seasonKey] ?? GAME.streakFreezesPerSeason,
    newBadges: awarded,
    week: weekKey(now),
    season: seasonForDate(now),
  };
}
