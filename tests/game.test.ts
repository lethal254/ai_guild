import { describe, expect, it } from "vitest";
import { awardXp } from "../src/lib/game/xp";
import { didRankUp, nextRank, rankForXp, rankProgress } from "../src/lib/game/ranks";
import { evaluateStreak } from "../src/lib/game/streaks";
import { seasonForDate, weekKey, addWeeks } from "../src/lib/game/calendar";
import { badgesEarned } from "../src/lib/game/badges";
import { GAME } from "../src/config/game";
import { medalDisplayName, rankDisplayName, rankLegacyLabel } from "../src/lib/pirate/display";
import { plural } from "../src/lib/pirate/copy";

describe("ranks", () => {
  it("starts at Curious and never goes down as XP grows", () => {
    expect(rankForXp(0).name).toBe("Curious");
    expect(rankForXp(149).name).toBe("Curious");
    expect(rankForXp(150).name).toBe("Tinkerer");
    expect(rankForXp(500).name).toBe("Builder");
    expect(rankForXp(4200).name).toBe("Guild Sage");
    expect(rankForXp(9000).name).toBe("Guild Sage");
  });

  it("reports progress toward the next rank", () => {
    const progress = rankProgress(325);
    expect(progress.current.name).toBe("Tinkerer");
    expect(progress.next?.name).toBe("Builder");
    expect(progress.ratio).toBeCloseTo((325 - 150) / (500 - 150));
    expect(nextRank(4200)).toBeNull();
    expect(didRankUp(490, 500)).toBe(true);
    expect(didRankUp(500, 540)).toBe(false);
  });

  it("maps each rank slug to a pirate display name without changing thresholds", () => {
    expect(GAME.ranks.map((rank) => [rank.slug, rank.minXp, rankDisplayName(rank)])).toEqual([
      ["curious", 0, "Deckhand"],
      ["tinkerer", 150, "Swabbie"],
      ["builder", 500, "Sailor"],
      ["artisan", 1000, "Boatswain"],
      ["mentor", 1800, "Quartermaster"],
      ["champion", 2800, "Captain"],
      ["guild-sage", 4200, "Pirate Legend"],
    ]);
    expect(rankLegacyLabel(rankForXp(2800))).toBe("Captain · formerly Champion");
    expect(medalDisplayName("first-ship", "First Ship")).toBe("Maiden Voyage");
    expect(medalDisplayName("helper", "Helpful Hand")).toBe("Helping Hand");
    expect(plural(1, "anchor")).toBe("1 anchor");
    expect(plural(2, "flag")).toBe("2 flags");
  });
});

describe("xp caps", () => {
  it("awards configured XP when under weekly and season caps", () => {
    const award = awardXp("SHIP_PROJECT", { weeklyCount: 0, seasonCount: 0 });
    expect(award.amount).toBe(GAME.actions.SHIP_PROJECT.xp);
    expect(award.capped).toBe(false);
  });

  it("awards zero XP when the weekly cap is already reached", () => {
    const award = awardXp("ATTEND_SESSION", {
      weeklyCount: GAME.actions.ATTEND_SESSION.weeklyCap,
      seasonCount: 1,
    });
    expect(award.amount).toBe(0);
    expect(award.capped).toBe(true);
  });

  it("awards zero XP when the season cap is already reached", () => {
    const award = awardXp("HOST_SESSION", {
      weeklyCount: 0,
      seasonCount: GAME.actions.HOST_SESSION.seasonCap,
    });
    expect(award.amount).toBe(0);
    expect(award.note).toMatch(/Season cap/);
  });
});

describe("seasons and weeks", () => {
  it("maps calendar quarters of 2027", () => {
    expect(seasonForDate(new Date("2027-01-01T00:00:00Z")).name).toBe("2027 Q1");
    expect(seasonForDate(new Date("2027-04-01T00:00:00Z")).name).toBe("2027 Q2");
    expect(seasonForDate(new Date("2027-12-31T23:00:00Z")).quarter).toBe(4);
  });

  it("builds stable ISO week keys", () => {
    expect(weekKey(new Date("2027-01-01T12:00:00Z"))).toBe("2026-W53");
    expect(addWeeks("2026-W53", 1)).toBe("2027-W01");
  });
});

describe("streaks", () => {
  const now = new Date("2027-01-20T12:00:00Z"); // Wednesday of 2027-W03

  it("counts consecutive active weeks and does not break mid-week", () => {
    const result = evaluateStreak({
      activeWeeks: ["2027-W01", "2027-W02"],
      existingFreezes: [],
      now,
    });
    expect(result.currentStreak).toBe(2);
    expect(result.freezesToApply).toHaveLength(0);
  });

  it("auto-uses a freeze for a missed completed week", () => {
    const result = evaluateStreak({
      activeWeeks: ["2027-W01", "2027-W03"],
      existingFreezes: [],
      now: new Date("2027-01-22T12:00:00Z"),
    });
    expect(result.freezesToApply.map((item) => item.weekKey)).toEqual(["2027-W02"]);
    expect(result.currentStreak).toBe(3);
  });

  it("resets the streak after freezes are exhausted and never mentions XP loss", () => {
    const result = evaluateStreak({
      activeWeeks: ["2027-W01", "2027-W05"],
      existingFreezes: [
        { weekKey: "2026-W52", seasonKey: "2027-Q1" },
        { weekKey: "2026-W51", seasonKey: "2027-Q1" },
      ],
      now: new Date("2027-02-05T12:00:00Z"),
    });
    expect(result.currentStreak).toBe(1);
    expect(result.freezesToApply.length).toBe(0);
  });
});

describe("badges", () => {
  it("awards first-time badges from activity snapshots", () => {
    expect(
      badgesEarned({
        approvedTypes: ["SHIP_PROJECT", "DEMO_PROJECT"],
        helpCount: 5,
        kudosGiven: 5,
        currentStreak: 4,
        lifetimeXp: 500,
        ownedSlugs: [],
      }),
    ).toEqual(
      expect.arrayContaining([
        "first-ship",
        "first-demo",
        "helper",
        "kudos-giver",
        "streak-4",
        "builder-rank",
      ]),
    );
  });
});
