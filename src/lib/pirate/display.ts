import { GAME, type BadgeConfig, type RankConfig } from "@/config/game";

export function rankDisplayName(rank: RankConfig): string {
  return rank.pirateName;
}

export function rankLegacyLabel(rank: RankConfig): string {
  return `${rank.pirateName} · formerly ${rank.name}`;
}

export function badgeBySlug(slug: string): BadgeConfig | undefined {
  return GAME.badges.find((badge) => badge.slug === slug);
}

export function medalDisplayName(slug: string, fallback: string): string {
  return badgeBySlug(slug)?.pirateName ?? fallback;
}

export function doubloonLabel(amount: number): string {
  return `${amount} doubloons (XP)`;
}

export const SEASON_TITLES: Record<number, string> = {
  1: "Season of the Trade Winds",
  2: "Season of the High Seas",
  3: "Season of the Monsoon",
  4: "Season of the Homeward Tide",
};

export function seasonFlavor(quarter: number, fallback: string): string {
  return SEASON_TITLES[quarter] ?? fallback;
}
