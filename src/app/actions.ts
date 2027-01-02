"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  canReview,
  createSession,
  destroySession,
  devLoginEnabled,
  isAdmin,
  requireUser,
} from "@/lib/auth/session";
import { hashToken, randomToken } from "@/lib/auth/crypto";
import { MAGIC_LINK_MINUTES } from "@/lib/auth/provider";
import { GAME } from "@/config/game";
import { ACTIVITY_TYPES, type ActivityType } from "@/lib/game/types";
import { weekKey } from "@/lib/game/calendar";
import { awardXp } from "@/lib/game/xp";
import { didRankUp } from "@/lib/game/ranks";
import { optionalSafeUrl } from "@/lib/urls";
import { seasonFor } from "@/lib/guild/seasons";
import { reconcileMemberProgress } from "@/lib/guild/progress";

export type ActionState = { error?: string; message?: string; magicLink?: string };

function refreshGuild() {
  revalidatePath("/", "layout");
}

export async function requestMagicLink(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email || !email.includes("@")) {
    return { error: "Enter the email on the guild roster." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { error: "That email is not on the guild roster yet. Ask an admin to add you." };
  }

  const token = randomToken();
  await prisma.magicLinkToken.create({
    data: {
      email,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + MAGIC_LINK_MINUTES * 60000),
    },
  });

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const magicLink = `${appUrl}/auth/callback?token=${token}`;
  console.info(`[auth] Magic link for ${email}: ${magicLink}`);

  if (devLoginEnabled()) {
    return {
      message: "Local mode: use the magic link below. No email was sent.",
      magicLink,
    };
  }

  return {
    message:
      "If that email is on the roster, a sign-in link was created. Check the server log until outbound email is configured.",
  };
}

export async function devSignIn(formData: FormData) {
  if (!devLoginEnabled()) {
    throw new Error("Demo sign-in is disabled");
  }
  const userId = String(formData.get("userId") ?? "");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Unknown member");
  await createSession(user.id);
  redirect("/guild");
}

export async function signOut() {
  await destroySession();
  redirect("/");
}

export async function logActivity(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const type = String(formData.get("type") ?? "") as ActivityType;
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const proofUrlRaw = String(formData.get("proofUrl") ?? "").trim();
  const proofNote = String(formData.get("proofNote") ?? "").trim();
  const teammateId = String(formData.get("teammateId") ?? "").trim() || null;
  const occurredOnRaw = String(formData.get("occurredOn") ?? "");

  if (!ACTIVITY_TYPES.includes(type)) return { error: "Pick an activity type." };
  if (title.length < 3) return { error: "Give the activity a short title." };

  const proofUrl = optionalSafeUrl(proofUrlRaw);
  if (proofUrlRaw && !proofUrl) return { error: "Proof links must start with http:// or https://." };
  if (!proofUrl && !proofNote && !teammateId) {
    return { error: "Add a proof link, a teammate confirmation, or a note for the host." };
  }
  if (teammateId === user.id) return { error: "Pick a different teammate to confirm." };

  const occurredOn = occurredOnRaw ? new Date(`${occurredOnRaw}T12:00:00Z`) : new Date();
  if (Number.isNaN(occurredOn.getTime())) return { error: "Use a valid date." };

  const season = await seasonFor(occurredOn);
  const proofKind = proofUrl
    ? "ARTIFACT_LINK"
    : teammateId
      ? "TEAMMATE_CONFIRMATION"
      : "HOST_APPROVAL";

  await prisma.activityClaim.create({
    data: {
      userId: user.id,
      seasonId: season.id,
      type,
      title,
      description: description || null,
      proofKind,
      proofUrl,
      proofNote: proofNote || null,
      teammateId,
      occurredOn,
      weekKey: weekKey(occurredOn),
    },
  });

  refreshGuild();
  return { message: "Sent to the captain's log. We'll let ye know once it's sealed." };
}

export async function reviewClaim(formData: FormData) {
  const reviewer = await requireUser();
  if (!canReview(reviewer.role)) throw new Error("Hosts and admins review claims.");

  const claimId = String(formData.get("claimId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const reviewNote = String(formData.get("reviewNote") ?? "").trim();

  const claim = await prisma.activityClaim.findUnique({
    where: { id: claimId },
    include: { user: true },
  });
  if (!claim || claim.status !== "PENDING") throw new Error("Claim is not pending.");

  if (decision === "reject") {
    await prisma.activityClaim.update({
      where: { id: claim.id },
      data: {
        status: "REJECTED",
        reviewedById: reviewer.id,
        reviewedAt: new Date(),
        reviewNote: reviewNote || null,
      },
    });
    if (claim.challengeSubmissionId) {
      await prisma.challengeSubmission.update({
        where: { id: claim.challengeSubmissionId },
        data: { status: "REJECTED" },
      });
    }
    refreshGuild();
    redirect("/review");
  }

  if (decision !== "approve") throw new Error("Unknown decision");

  const [weeklyCount, seasonCount] = await Promise.all([
    prisma.activityClaim.count({
      where: {
        userId: claim.userId,
        type: claim.type,
        weekKey: claim.weekKey,
        status: "APPROVED",
      },
    }),
    prisma.activityClaim.count({
      where: {
        userId: claim.userId,
        type: claim.type,
        seasonId: claim.seasonId,
        status: "APPROVED",
      },
    }),
  ]);

  const award = awardXp(claim.type as ActivityType, { weeklyCount, seasonCount });
  const previousXp = claim.user.lifetimeXp;

  await prisma.$transaction(async (tx) => {
    await tx.activityClaim.update({
      where: { id: claim.id },
      data: {
        status: "APPROVED",
        xpAwarded: award.amount,
        capNote: award.note,
        reviewedById: reviewer.id,
        reviewedAt: new Date(),
        reviewNote: reviewNote || null,
      },
    });
    if (award.amount > 0) {
      await tx.xpEvent.create({
        data: {
          userId: claim.userId,
          seasonId: claim.seasonId,
          claimId: claim.id,
          amount: award.amount,
          reason: GAME.actions[claim.type as ActivityType].label,
        },
      });
      await tx.user.update({
        where: { id: claim.userId },
        data: { lifetimeXp: { increment: award.amount } },
      });
    }
    if (claim.challengeSubmissionId) {
      await tx.challengeSubmission.update({
        where: { id: claim.challengeSubmissionId },
        data: { status: "APPROVED" },
      });
    }
  });

  const progress = await reconcileMemberProgress(claim.userId);
  const nextXp = previousXp + award.amount;
  const params = new URLSearchParams({
    celebrate: "1",
    xp: String(award.amount),
    who: claim.user.name,
  });
  if (didRankUp(previousXp, nextXp)) params.set("rankup", "1");
  if (progress.newBadges.length) params.set("badge", "1");
  refreshGuild();
  redirect(`/review?${params.toString()}`);
}

export async function giveKudos(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const toUserId = String(formData.get("toUserId") ?? "");
  const message = String(formData.get("message") ?? "").trim();
  if (!toUserId || toUserId === user.id) return { error: "Pick a teammate to cheer on." };
  if (message.length < 3) return { error: "Add a short note with the kudos." };

  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const sentToday = await prisma.kudos.count({
    where: { fromUserId: user.id, createdAt: { gte: startOfDay } },
  });
  if (sentToday >= GAME.kudosDailyLimit) {
    return { error: `You can send ${GAME.kudosDailyLimit} kudos a day. Save some cheer for tomorrow.` };
  }

  const recipient = await prisma.user.findUnique({ where: { id: toUserId } });
  if (!recipient) return { error: "That member was not found." };

  const season = await seasonFor(new Date());
  await prisma.kudos.create({
    data: { fromUserId: user.id, toUserId, seasonId: season.id, message },
  });
  await reconcileMemberProgress(user.id);
  refreshGuild();
  return { message: `Flag raised for ${recipient.name}. No doubloons, just appreciation.` };
}

export async function submitChallenge(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const challengeId = String(formData.get("challengeId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const urlRaw = String(formData.get("url") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const url = optionalSafeUrl(urlRaw);

  if (!url) return { error: "Add an http(s) link to your entry." };
  if (title.length < 3) return { error: "Name your entry." };

  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge) return { error: "Challenge not found." };
  const now = new Date();
  if (now < challenge.startsAt || now > challenge.endsAt) {
    return { error: "This challenge is not open." };
  }

  const existing = await prisma.challengeSubmission.findUnique({
    where: { challengeId_userId: { challengeId, userId: user.id } },
  });
  if (existing) return { error: "You already submitted an entry for this challenge." };

  const season = await seasonFor(now);
  const submission = await prisma.challengeSubmission.create({
    data: { challengeId, userId: user.id, title, url, notes: notes || null },
  });
  await prisma.activityClaim.create({
    data: {
      userId: user.id,
      seasonId: season.id,
      type: "COMPLETE_CHALLENGE",
      title: `Challenge: ${challenge.title}`,
      description: title,
      proofKind: "ARTIFACT_LINK",
      proofUrl: url,
      proofNote: notes || null,
      occurredOn: now,
      weekKey: weekKey(now),
      challengeSubmissionId: submission.id,
    },
  });

  refreshGuild();
  return { message: "Quest entry sent. Doubloons land after the captain seals it." };
}

export async function createChallenge(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (!canReview(user.role)) return { error: "Hosts and admins post challenges." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const startsAt = new Date(`${String(formData.get("startsAt") ?? "")}T00:00:00Z`);
  const endsAt = new Date(`${String(formData.get("endsAt") ?? "")}T23:59:59Z`);
  if (title.length < 3 || description.length < 8) {
    return { error: "Add a title and a short brief." };
  }
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) {
    return { error: "Use a valid date range." };
  }

  const season = await seasonFor(startsAt);
  await prisma.challenge.create({
    data: {
      seasonId: season.id,
      title,
      description,
      startsAt,
      endsAt,
      createdById: user.id,
    },
  });
  refreshGuild();
  return { message: "Quest posted for the crew." };
}

export async function updateProfile(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const showOnLeaderboard = formData.get("showOnLeaderboard") === "on";
  if (name.length < 2) return { error: "Name is required." };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      title: title || null,
      bio: bio || null,
      showOnLeaderboard,
    },
  });
  refreshGuild();
  return { message: "Profile saved." };
}

export async function addMember(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (!isAdmin(user.role)) return { error: "Only admins can add members." };
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const role = String(formData.get("role") ?? "MEMBER");
  if (!email.includes("@") || name.length < 2) return { error: "Name and email are required." };
  if (!["MEMBER", "HOST", "ADMIN"].includes(role)) return { error: "Unknown role." };

  try {
    await prisma.user.create({
      data: { email, name, role: role as "MEMBER" | "HOST" | "ADMIN" },
    });
  } catch {
    return { error: "That email is already on the roster." };
  }
  refreshGuild();
  return { message: `${name} can now sign in.` };
}
