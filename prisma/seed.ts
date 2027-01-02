import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type ActivityType, type Role } from "../src/generated/prisma/client";
import { GAME } from "../src/config/game";
import { seasonsForYear, weekKey } from "../src/lib/game/calendar";
import { badgesEarned } from "../src/lib/game/badges";
import { evaluateStreak } from "../src/lib/game/streaks";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

type SeedClaim = {
  email: string;
  type: ActivityType;
  title: string;
  occurredOn: string;
  proofUrl?: string;
  status?: "PENDING" | "APPROVED";
};

async function main() {
  await prisma.userBadge.deleteMany();
  await prisma.streakFreezeUse.deleteMany();
  await prisma.streakState.deleteMany();
  await prisma.xpEvent.deleteMany();
  await prisma.activityClaim.deleteMany();
  await prisma.challengeSubmission.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.kudos.deleteMany();
  await prisma.session.deleteMany();
  await prisma.magicLinkToken.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.user.deleteMany();
  await prisma.season.deleteMany();

  for (const year of [2027, 2028] as number[]) {
    for (const season of seasonsForYear(year)) {
      await prisma.season.create({ data: season });
    }
  }

  for (const badge of GAME.badges) {
    await prisma.badge.create({
      data: {
        slug: badge.slug,
        name: badge.pirateName,
        description: badge.description,
        icon: badge.icon,
      },
    });
  }

  const people: Array<{
    email: string;
    name: string;
    role: Role;
    title: string;
    bio: string;
    joinedAt: string;
    showOnLeaderboard?: boolean;
  }> = [
    {
      email: "mira.quill@example.guild",
      name: "Mira Quill",
      role: "ADMIN",
      title: "Guild steward",
      bio: "Keeps the roster tidy and the review queue moving. Sample admin, not a real person.",
      joinedAt: "2026-09-12",
    },
    {
      email: "jonah.hale@example.guild",
      name: "Jonah Hale",
      role: "HOST",
      title: "Build session host",
      bio: "Runs the twice-monthly build nights. Sample host.",
      joinedAt: "2026-10-02",
    },
    {
      email: "casey.brooks@example.guild",
      name: "Casey Brooks",
      role: "HOST",
      title: "Learning session host",
      bio: "Hosts the learning sessions for mixed-skill teammates. Sample host.",
      joinedAt: "2026-10-18",
    },
    {
      email: "priya.shah@example.guild",
      name: "Priya Shah",
      role: "MEMBER",
      title: "Product engineer",
      bio: "Ships small internal tools and writes up what worked. Sample member.",
      joinedAt: "2026-11-04",
    },
    {
      email: "sam.okonkwo@example.guild",
      name: "Sam Okonkwo",
      role: "MEMBER",
      title: "Operations partner",
      bio: "Non-technical teammate exploring prompts for weekly reporting. Sample member.",
      joinedAt: "2026-11-20",
    },
    {
      email: "riley.nguyen@example.guild",
      name: "Riley Nguyen",
      role: "MEMBER",
      title: "Designer",
      bio: "Prefers to share work without appearing on boards. Sample member.",
      joinedAt: "2026-12-01",
      showOnLeaderboard: false,
    },
    {
      email: "leo.martins@example.guild",
      name: "Leo Martins",
      role: "MEMBER",
      title: "New analyst",
      bio: "Joined this season and is collecting first badges. Sample rookie.",
      joinedAt: "2027-01-01",
    },
    {
      email: "avery.kim@example.guild",
      name: "Avery Kim",
      role: "MEMBER",
      title: "Support lead",
      bio: "Trying AI helpers for ticket drafts. Sample rookie.",
      joinedAt: "2026-12-20",
    },
  ];

  const users = new Map<string, { id: string }>();
  for (const person of people) {
    const user = await prisma.user.create({
      data: {
        email: person.email,
        name: person.name,
        role: person.role,
        title: person.title,
        bio: person.bio,
        joinedAt: new Date(`${person.joinedAt}T12:00:00Z`),
        showOnLeaderboard: person.showOnLeaderboard ?? true,
      },
    });
    users.set(person.email, user);
  }

  const q1 = await prisma.season.findUniqueOrThrow({
    where: { year_quarter: { year: 2027, quarter: 1 } },
  });

  const claims: SeedClaim[] = [
    { email: "mira.quill@example.guild", type: "HOST_SESSION", title: "Kickoff learning circle", occurredOn: "2026-12-04", proofUrl: "https://example.guild/sessions/kickoff" },
    { email: "mira.quill@example.guild", type: "SHIP_PROJECT", title: "Guild handbook bot", occurredOn: "2026-12-11", proofUrl: "https://example.guild/projects/handbook-bot" },
    { email: "mira.quill@example.guild", type: "HELP_PEER_REVIEW", title: "Reviewed Sam's prompt pack", occurredOn: "2026-12-12" },
    { email: "jonah.hale@example.guild", type: "HOST_SESSION", title: "December build night", occurredOn: "2026-12-18", proofUrl: "https://example.guild/sessions/build-dec" },
    { email: "jonah.hale@example.guild", type: "DEMO_PROJECT", title: "Demoed a meeting summarizer", occurredOn: "2026-12-18", proofUrl: "https://example.guild/demos/summarizer" },
    { email: "casey.brooks@example.guild", type: "HOST_SESSION", title: "January learning session", occurredOn: "2027-01-08", proofUrl: "https://example.guild/sessions/learn-jan" },
    { email: "casey.brooks@example.guild", type: "ATTEND_SESSION", title: "Joined December build night", occurredOn: "2026-12-18" },
    { email: "priya.shah@example.guild", type: "SHIP_PROJECT", title: "Invoice classifier prototype", occurredOn: "2026-12-09", proofUrl: "https://example.guild/projects/invoice-classifier" },
    { email: "priya.shah@example.guild", type: "DEMO_PROJECT", title: "Showed the classifier", occurredOn: "2026-12-18", proofUrl: "https://example.guild/demos/classifier" },
    { email: "priya.shah@example.guild", type: "SHARE_WORK", title: "Posted a write-up internally", occurredOn: "2026-12-19", proofUrl: "https://example.guild/posts/classifier" },
    { email: "priya.shah@example.guild", type: "ATTEND_SESSION", title: "January learning session", occurredOn: "2027-01-08" },
    { email: "priya.shah@example.guild", type: "HELP_PEER_REVIEW", title: "Paired with Avery on ticket drafts", occurredOn: "2027-01-09" },
    { email: "sam.okonkwo@example.guild", type: "ATTEND_SESSION", title: "Kickoff learning circle", occurredOn: "2026-12-04" },
    { email: "sam.okonkwo@example.guild", type: "ATTEND_SESSION", title: "January learning session", occurredOn: "2027-01-08" },
    { email: "sam.okonkwo@example.guild", type: "SHIP_PROJECT", title: "Weekly ops prompt pack", occurredOn: "2026-12-16", proofUrl: "https://example.guild/projects/ops-prompts" },
    { email: "riley.nguyen@example.guild", type: "DEMO_PROJECT", title: "Demoed a research board", occurredOn: "2026-12-18", proofUrl: "https://example.guild/demos/research-board" },
    { email: "riley.nguyen@example.guild", type: "SHARE_WORK", title: "Shared the board on the intranet", occurredOn: "2026-12-20", proofUrl: "https://example.guild/posts/research-board" },
    { email: "leo.martins@example.guild", type: "ATTEND_SESSION", title: "First guild session", occurredOn: "2027-01-08" },
    { email: "avery.kim@example.guild", type: "ATTEND_SESSION", title: "January learning session", occurredOn: "2027-01-08" },
    { email: "avery.kim@example.guild", type: "HELP_PEER_REVIEW", title: "Shared ticket examples with Sam", occurredOn: "2027-01-09" },
    {
      email: "leo.martins@example.guild",
      type: "SHIP_PROJECT",
      title: "CSV cleanup helper",
      occurredOn: "2027-01-10",
      proofUrl: "https://example.guild/projects/csv-helper",
      status: "PENDING",
    },
    {
      email: "sam.okonkwo@example.guild",
      type: "SHARE_WORK",
      title: "Drafted a LinkedIn note",
      occurredOn: "2027-01-11",
      proofUrl: "https://example.guild/posts/ops-note",
      status: "PENDING",
    },
  ];

  for (const claim of claims) {
    const user = users.get(claim.email)!;
    const occurredOn = new Date(`${claim.occurredOn}T12:00:00Z`);
    const season =
      occurredOn.getUTCFullYear() === 2027
        ? q1
        : await prisma.season.findFirstOrThrow({
            where: { startsAt: { lte: occurredOn }, endsAt: { gte: occurredOn } },
          }).catch(async () => {
            // 2026 activity still needs a season row for history.
            return prisma.season.create({
              data: {
                year: 2026,
                quarter: 4,
                name: "2026 Q4",
                startsAt: new Date("2026-10-01T00:00:00Z"),
                endsAt: new Date("2026-12-31T23:59:59.999Z"),
              },
            });
          });

    const status = claim.status ?? "APPROVED";
    const xp = status === "APPROVED" ? GAME.actions[claim.type].xp : 0;
    const created = await prisma.activityClaim.create({
      data: {
        userId: user.id,
        seasonId: season.id,
        type: claim.type,
        title: claim.title,
        proofKind: claim.proofUrl ? "ARTIFACT_LINK" : "HOST_APPROVAL",
        proofUrl: claim.proofUrl,
        proofNote: claim.proofUrl ? null : "Host confirmed attendance in the sample seed.",
        occurredOn,
        weekKey: weekKey(occurredOn),
        status,
        xpAwarded: xp,
        reviewedAt: status === "APPROVED" ? occurredOn : null,
      },
    });
    if (status === "APPROVED" && xp > 0) {
      await prisma.xpEvent.create({
        data: {
          userId: user.id,
          seasonId: season.id,
          claimId: created.id,
          amount: xp,
          reason: GAME.actions[claim.type].label,
        },
      });
      await prisma.user.update({
        where: { id: user.id },
        data: { lifetimeXp: { increment: xp } },
      });
    }
  }

  const kudosPairs = [
    ["priya.shah@example.guild", "sam.okonkwo@example.guild", "The ops prompt pack saved my Friday."],
    ["sam.okonkwo@example.guild", "priya.shah@example.guild", "Thanks for sitting with me on the classifier demo."],
    ["avery.kim@example.guild", "priya.shah@example.guild", "Patient pairing on ticket drafts."],
    ["leo.martins@example.guild", "casey.brooks@example.guild", "The learning session made the jargon click."],
    ["jonah.hale@example.guild", "riley.nguyen@example.guild", "The research board is easy to reuse."],
    ["mira.quill@example.guild", "jonah.hale@example.guild", "Build night ran smoothly."],
  ] as const;

  for (const [from, to, message] of kudosPairs) {
    await prisma.kudos.create({
      data: {
        fromUserId: users.get(from)!.id,
        toUserId: users.get(to)!.id,
        seasonId: q1.id,
        message,
      },
    });
  }

  const challenge = await prisma.challenge.create({
    data: {
      seasonId: q1.id,
      title: "January: a helper for a real weekly chore",
      description:
        "Build a tiny helper for a chore you already do: notes, checklists, drafts, or cleanup. Share a link a teammate can open.",
      startsAt: new Date("2027-01-01T00:00:00Z"),
      endsAt: new Date("2027-01-31T23:59:59Z"),
      createdById: users.get("jonah.hale@example.guild")!.id,
    },
  });

  const averyEntry = await prisma.challengeSubmission.create({
    data: {
      challengeId: challenge.id,
      userId: users.get("avery.kim@example.guild")!.id,
      title: "Ticket draft helper",
      url: "https://example.guild/challenges/ticket-drafts",
      notes: "Sample entry waiting for review.",
    },
  });
  await prisma.activityClaim.create({
    data: {
      userId: users.get("avery.kim@example.guild")!.id,
      seasonId: q1.id,
      type: "COMPLETE_CHALLENGE",
      title: `Challenge: ${challenge.title}`,
      description: averyEntry.title,
      proofKind: "ARTIFACT_LINK",
      proofUrl: averyEntry.url,
      occurredOn: new Date("2027-01-12T12:00:00Z"),
      weekKey: weekKey(new Date("2027-01-12T12:00:00Z")),
      challengeSubmissionId: averyEntry.id,
    },
  });

  const allUsers = await prisma.user.findMany();
  for (const user of allUsers) {
    const approved = await prisma.activityClaim.findMany({
      where: { userId: user.id, status: "APPROVED" },
    });
    const evaluation = evaluateStreak({
      activeWeeks: approved.map((claim) => claim.weekKey),
      existingFreezes: [],
      now: new Date("2027-01-15T12:00:00Z"),
    });
    for (const freeze of evaluation.freezesToApply) {
      const [yearPart, quarterPart] = freeze.seasonKey.split("-Q");
      const season = await prisma.season.findUnique({
        where: { year_quarter: { year: Number(yearPart), quarter: Number(quarterPart) } },
      });
      if (!season) continue;
      await prisma.streakFreezeUse.create({
        data: { userId: user.id, seasonId: season.id, weekKey: freeze.weekKey },
      });
    }
    await prisma.streakState.create({
      data: {
        userId: user.id,
        currentStreak: evaluation.currentStreak,
        longestStreak: evaluation.longestStreak,
        lastActiveWeek: evaluation.lastActiveWeek,
      },
    });
    const kudosGiven = await prisma.kudos.count({ where: { fromUserId: user.id } });
    const slugs = badgesEarned({
      approvedTypes: approved.map((claim) => claim.type),
      helpCount: approved.filter((claim) => claim.type === "HELP_PEER_REVIEW").length,
      kudosGiven,
      currentStreak: evaluation.currentStreak,
      lifetimeXp: user.lifetimeXp,
      ownedSlugs: [],
    });
    for (const slug of slugs) {
      const badge = await prisma.badge.findUniqueOrThrow({ where: { slug } });
      await prisma.userBadge.create({ data: { userId: user.id, badgeId: badge.id } });
    }
  }

  console.log("Seeded sample guild data. All names and emails are fictional.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
