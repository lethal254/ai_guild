import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth/crypto";
import { createSession } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const fail = NextResponse.redirect(new URL("/?error=link", request.url));
  if (!token) return fail;

  const record = await prisma.magicLinkToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });
  if (!record || record.usedAt || record.expiresAt < new Date()) return fail;

  const user = await prisma.user.findUnique({ where: { email: record.email } });
  if (!user) return fail;

  await prisma.magicLinkToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });
  await createSession(user.id);
  return NextResponse.redirect(new URL("/guild", request.url));
}
