import type { ActivityType } from "@/lib/game/types";
import { rankForXp } from "@/lib/game/ranks";

export type BadgeSnapshot = {
  approvedTypes: ActivityType[];
  helpCount: number;
  kudosGiven: number;
  currentStreak: number;
  lifetimeXp: number;
  ownedSlugs: string[];
};

export function badgesEarned(snapshot: BadgeSnapshot): string[] {
  const owned = new Set(snapshot.ownedSlugs);
  const earned: string[] = [];
  const types = new Set(snapshot.approvedTypes);

  const consider = (slug: string, condition: boolean) => {
    if (condition && !owned.has(slug)) earned.push(slug);
  };

  consider("first-ship", types.has("SHIP_PROJECT"));
  consider("first-demo", types.has("DEMO_PROJECT"));
  consider("helper", snapshot.helpCount >= 5);
  consider("host", types.has("HOST_SESSION"));
  consider("first-share", types.has("SHARE_WORK"));
  consider("challenger", types.has("COMPLETE_CHALLENGE"));
  consider("streak-4", snapshot.currentStreak >= 4);
  consider("streak-8", snapshot.currentStreak >= 8);
  consider("kudos-giver", snapshot.kudosGiven >= 5);
  consider("builder-rank", rankForXp(snapshot.lifetimeXp).minXp >= 500);

  return earned;
}
