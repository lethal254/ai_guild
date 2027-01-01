import type { ActivityType } from "@/lib/game/types";

export const GAME = {
  seasonYear: 2027,
  streakFreezesPerSeason: 2,
  rookieWindowDays: 90,
  kudosDailyLimit: 5,
  ranks: [
    { slug: "curious", name: "Curious", minXp: 0, blurb: "Showing up and looking around." },
    { slug: "tinkerer", name: "Tinkerer", minXp: 150, blurb: "Trying tools and sharing notes." },
    { slug: "builder", name: "Builder", minXp: 500, blurb: "Shipping useful work." },
    { slug: "artisan", name: "Artisan", minXp: 1000, blurb: "Crafting work others reuse." },
    { slug: "mentor", name: "Mentor", minXp: 1800, blurb: "Helping the guild grow." },
    { slug: "champion", name: "Champion", minXp: 2800, blurb: "A steady force in the guild." },
    { slug: "guild-sage", name: "Guild Sage", minXp: 4200, blurb: "Lifetime craft and care." },
  ],
  actions: {
    HOST_SESSION: {
      label: "Host a session",
      xp: 50,
      weeklyCap: 1,
      seasonCap: 6,
      hint: "You ran a learning or build session.",
    },
    SHIP_PROJECT: {
      label: "Ship a project",
      xp: 40,
      weeklyCap: 2,
      seasonCap: 8,
      hint: "Something usable landed for a teammate or team.",
    },
    DEMO_PROJECT: {
      label: "Demo a project",
      xp: 25,
      weeklyCap: 2,
      seasonCap: 8,
      hint: "You showed work in a guild session or async.",
    },
    ATTEND_SESSION: {
      label: "Attend a session",
      xp: 20,
      weeklyCap: 2,
      seasonCap: 8,
      hint: "You joined a learning or build session.",
    },
    HELP_PEER_REVIEW: {
      label: "Help someone / peer review",
      xp: 15,
      weeklyCap: 4,
      seasonCap: 30,
      hint: "You unblocked a teammate or reviewed their work.",
    },
    SHARE_WORK: {
      label: "Share your work",
      xp: 15,
      weeklyCap: 2,
      seasonCap: 12,
      hint: "You posted on LinkedIn, X, or an internal channel.",
    },
    COMPLETE_CHALLENGE: {
      label: "Complete a monthly challenge",
      xp: 10,
      weeklyCap: 1,
      seasonCap: 3,
      hint: "Your challenge entry was accepted.",
    },
  } satisfies Record<
    ActivityType,
    { label: string; xp: number; weeklyCap: number; seasonCap: number; hint: string }
  >,
  badges: [
    { slug: "first-ship", name: "First Ship", description: "Shipped a project.", icon: "🚀" },
    { slug: "first-demo", name: "Show and Tell", description: "Demoed a project.", icon: "🎤" },
    { slug: "helper", name: "Helpful Hand", description: "Helped teammates five times.", icon: "🤝" },
    { slug: "host", name: "Session Host", description: "Hosted a guild session.", icon: "🏕️" },
    { slug: "first-share", name: "Town Crier", description: "Shared work publicly.", icon: "📣" },
    { slug: "challenger", name: "Challenger", description: "Completed a monthly challenge.", icon: "🏁" },
    { slug: "streak-4", name: "Four-Week Flame", description: "Kept a 4-week activity streak.", icon: "🔥" },
    { slug: "streak-8", name: "Eight-Week Flame", description: "Kept an 8-week activity streak.", icon: "🌟" },
    { slug: "kudos-giver", name: "Cheer Squad", description: "Gave kudos five times.", icon: "💛" },
    { slug: "builder-rank", name: "Builder Rank", description: "Reached Builder.", icon: "🛠️" },
  ],
} as const;

export type RankConfig = (typeof GAME.ranks)[number];
