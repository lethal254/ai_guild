import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { hashToken, randomToken } from "@/lib/auth/crypto";
import { SESSION_COOKIE, SESSION_DAYS } from "@/lib/auth/provider";
import type { Role } from "@/generated/prisma/client";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  lifetimeXp: number;
  showOnLeaderboard: boolean;
  title: string | null;
  bio: string | null;
  joinedAt: Date;
};

export async function createSession(userId: string): Promise<void> {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await prisma.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt },
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
    }
    return null;
  }

  const { user } = session;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    lifetimeXp: user.lifetimeXp,
    showOnLeaderboard: user.showOnLeaderboard,
    title: user.title,
    bio: user.bio,
    joinedAt: user.joinedAt,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Sign in required");
  }
  return user;
}

export function canReview(role: Role): boolean {
  return role === "HOST" || role === "ADMIN";
}

export function isAdmin(role: Role): boolean {
  return role === "ADMIN";
}

export function devLoginEnabled(): boolean {
  return process.env.AUTH_DEV_LOGIN === "true" && process.env.NODE_ENV !== "production";
}
