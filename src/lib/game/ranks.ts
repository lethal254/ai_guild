import { GAME, type RankConfig } from "@/config/game";

export function rankForXp(lifetimeXp: number): RankConfig {
  let current: RankConfig = GAME.ranks[0];
  for (const rank of GAME.ranks) {
    if (lifetimeXp >= rank.minXp) current = rank;
  }
  return current;
}

export function nextRank(lifetimeXp: number): RankConfig | null {
  const current = rankForXp(lifetimeXp);
  const index = GAME.ranks.findIndex((rank) => rank.slug === current.slug);
  return GAME.ranks[index + 1] ?? null;
}

export function rankProgress(lifetimeXp: number): {
  current: RankConfig;
  next: RankConfig | null;
  earnedIntoRank: number;
  span: number;
  ratio: number;
} {
  const current = rankForXp(lifetimeXp);
  const next = nextRank(lifetimeXp);
  if (!next) {
    return { current, next, earnedIntoRank: lifetimeXp - current.minXp, span: 1, ratio: 1 };
  }
  const span = next.minXp - current.minXp;
  const earnedIntoRank = lifetimeXp - current.minXp;
  return {
    current,
    next,
    earnedIntoRank,
    span,
    ratio: Math.min(1, Math.max(0, earnedIntoRank / span)),
  };
}

export function didRankUp(previousXp: number, nextXp: number): boolean {
  return rankForXp(previousXp).slug !== rankForXp(nextXp).slug;
}
