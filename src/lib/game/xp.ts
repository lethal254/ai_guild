import { GAME } from "@/config/game";
import type { ActivityType } from "@/lib/game/types";

export type CapCounts = {
  weeklyCount: number;
  seasonCount: number;
};

export type XpAward = {
  amount: number;
  capped: boolean;
  note: string | null;
};

export function actionConfig(type: ActivityType) {
  return GAME.actions[type];
}

export function awardXp(type: ActivityType, counts: CapCounts): XpAward {
  const action = GAME.actions[type];
  if (counts.weeklyCount >= action.weeklyCap) {
    return {
      amount: 0,
      capped: true,
      note: `Weekly cap reached for ${action.label} (${action.weeklyCap}/week). Activity still counts.`,
    };
  }
  if (counts.seasonCount >= action.seasonCap) {
    return {
      amount: 0,
      capped: true,
      note: `Season cap reached for ${action.label} (${action.seasonCap}/season). Activity still counts.`,
    };
  }
  return { amount: action.xp, capped: false, note: null };
}
