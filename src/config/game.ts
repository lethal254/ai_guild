import type { ActivityType } from "@/lib/game/types";

export const GAME = {
  seasonYear: 2027,
  streakFreezesPerSeason: 2,
  rookieWindowDays: 90,
  kudosDailyLimit: 5,
  ranks: [
    {
      slug: "curious",
      name: "Curious",
      pirateName: "Deckhand",
      minXp: 0,
      blurb: "Showing up and looking around.",
      pirateBlurb: "New aboard the Guild Galleon.",
    },
    {
      slug: "tinkerer",
      name: "Tinkerer",
      pirateName: "Swabbie",
      minXp: 150,
      blurb: "Trying tools and sharing notes.",
      pirateBlurb: "Learning the ropes and sharing notes.",
    },
    {
      slug: "builder",
      name: "Builder",
      pirateName: "Sailor",
      minXp: 500,
      blurb: "Shipping useful work.",
      pirateBlurb: "Shipping useful work for the crew.",
    },
    {
      slug: "artisan",
      name: "Artisan",
      pirateName: "Boatswain",
      minXp: 1000,
      blurb: "Crafting work others reuse.",
      pirateBlurb: "Crafting work the crew reuses.",
    },
    {
      slug: "mentor",
      name: "Mentor",
      pirateName: "Quartermaster",
      minXp: 1800,
      blurb: "Helping the guild grow.",
      pirateBlurb: "Helping the crew grow.",
    },
    {
      slug: "champion",
      name: "Champion",
      pirateName: "Captain",
      minXp: 2800,
      blurb: "A steady force in the guild.",
      pirateBlurb: "A steady hand on the helm.",
    },
    {
      slug: "guild-sage",
      name: "Guild Sage",
      pirateName: "Pirate Legend",
      minXp: 4200,
      blurb: "Lifetime craft and care.",
      pirateBlurb: "Lifetime craft, care, and stories.",
    },
  ],
  actions: {
    HOST_SESSION: {
      label: "Host a session",
      pirateLabel: "Host a gathering",
      xp: 50,
      weeklyCap: 1,
      seasonCap: 6,
      hint: "You ran a learning or build session.",
    },
    SHIP_PROJECT: {
      label: "Ship a project",
      pirateLabel: "Ship a project",
      xp: 40,
      weeklyCap: 2,
      seasonCap: 8,
      hint: "Something usable landed for a teammate or team.",
    },
    DEMO_PROJECT: {
      label: "Demo a project",
      pirateLabel: "Show the crew",
      xp: 25,
      weeklyCap: 2,
      seasonCap: 8,
      hint: "You showed work in a guild session or async.",
    },
    ATTEND_SESSION: {
      label: "Attend a session",
      pirateLabel: "Join a gathering",
      xp: 20,
      weeklyCap: 2,
      seasonCap: 8,
      hint: "You joined a learning or build session.",
    },
    HELP_PEER_REVIEW: {
      label: "Help someone / peer review",
      pirateLabel: "Help a crewmate",
      xp: 15,
      weeklyCap: 4,
      seasonCap: 30,
      hint: "You unblocked a teammate or reviewed their work.",
    },
    SHARE_WORK: {
      label: "Share your work",
      pirateLabel: "Share yer work",
      xp: 15,
      weeklyCap: 2,
      seasonCap: 12,
      hint: "You posted on LinkedIn, X, or an internal channel.",
    },
    COMPLETE_CHALLENGE: {
      label: "Complete a monthly challenge",
      pirateLabel: "Finish a quest",
      xp: 10,
      weeklyCap: 1,
      seasonCap: 3,
      hint: "Your challenge entry was accepted.",
    },
  } satisfies Record<
    ActivityType,
    {
      label: string;
      pirateLabel: string;
      xp: number;
      weeklyCap: number;
      seasonCap: number;
      hint: string;
    }
  >,
  badges: [
    {
      slug: "first-ship",
      name: "First Ship",
      pirateName: "Maiden Voyage",
      description: "Shipped a project.",
      icon: "🚀",
    },
    {
      slug: "first-demo",
      name: "Show and Tell",
      pirateName: "Lookout's Spyglass",
      description: "Demoed a project.",
      icon: "🎤",
    },
    {
      slug: "helper",
      name: "Helpful Hand",
      pirateName: "Helping Hand",
      description: "Helped teammates five times.",
      icon: "🤝",
    },
    {
      slug: "host",
      name: "Session Host",
      pirateName: "Harbourmaster",
      description: "Hosted a guild session.",
      icon: "🏕️",
    },
    {
      slug: "first-share",
      name: "Town Crier",
      pirateName: "Signal Flags",
      description: "Shared work publicly.",
      icon: "📣",
    },
    {
      slug: "challenger",
      name: "Challenger",
      pirateName: "Treasure Hunter",
      description: "Completed a monthly challenge.",
      icon: "🏁",
    },
    {
      slug: "streak-4",
      name: "Four-Week Flame",
      pirateName: "Four-Week Voyage",
      description: "Kept a 4-week activity streak.",
      icon: "🔥",
    },
    {
      slug: "streak-8",
      name: "Eight-Week Flame",
      pirateName: "Eight-Week Voyage",
      description: "Kept an 8-week activity streak.",
      icon: "🌟",
    },
    {
      slug: "kudos-giver",
      name: "Cheer Squad",
      pirateName: "Flag Raiser",
      description: "Gave kudos five times.",
      icon: "💛",
    },
    {
      slug: "builder-rank",
      name: "Builder Rank",
      pirateName: "Sailor's Stripes",
      description: "Reached Builder.",
      icon: "🛠️",
    },
  ],
} as const;

export type RankConfig = (typeof GAME.ranks)[number];
export type BadgeConfig = (typeof GAME.badges)[number];
