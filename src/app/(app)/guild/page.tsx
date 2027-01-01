import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { RankBadge } from "@/components/RankBadge";
import { XpBar } from "@/components/XpBar";
import { reconcileMemberProgress } from "@/lib/guild/progress";
import { currentSeason } from "@/lib/guild/seasons";
import { GAME } from "@/config/game";

export default async function GuildHallPage() {
  const user = await requireUser();
  const progress = await reconcileMemberProgress(user.id);
  const season = await currentSeason();
  const [fresh, badges, pending, recent, seasonXp] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: user.id } }),
    prisma.userBadge.findMany({
      where: { userId: user.id },
      include: { badge: true },
      orderBy: { earnedAt: "desc" },
    }),
    prisma.activityClaim.count({ where: { userId: user.id, status: "PENDING" } }),
    prisma.activityClaim.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.xpEvent.aggregate({
      where: { userId: user.id, seasonId: season.id },
      _sum: { amount: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <p className="text-sm text-teal">{season.name} season</p>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl">Welcome back, {fresh.name.split(" ")[0]}</h1>
            <p className="mt-2 max-w-xl text-muted">
              The loop is simple: learn, build, share, get recognized. Caps keep the game friendly.
            </p>
          </div>
          <RankBadge lifetimeXp={fresh.lifetimeXp} size="lg" />
        </div>
        <div className="mt-6">
          <XpBar lifetimeXp={fresh.lifetimeXp} />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <Stat label={`${season.name} XP`} value={String(seasonXp._sum.amount ?? 0)} />
          <Stat label="Streak" value={`${progress.streak} wk`} />
          <Stat label="Freezes left" value={String(progress.freezesRemaining)} />
          <Stat label="Pending claims" value={String(pending)} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/log" className="btn btn-gold">
            Log an activity
          </Link>
          <Link href="/challenges" className="btn btn-teal">
            Open challenges
          </Link>
          <Link href="/settings" className="btn btn-ghost">
            Profile settings
          </Link>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-2xl">Badges</h2>
          {badges.length === 0 ? (
            <p className="mt-3 text-muted">Ship, demo, help, or host to earn the first ones.</p>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {badges.map((item) => (
                <li key={item.badgeId} className="rounded-2xl border border-line bg-ink/40 p-3">
                  <p className="text-2xl">{item.badge.icon}</p>
                  <p className="font-semibold">{item.badge.name}</p>
                  <p className="text-xs text-muted">{item.badge.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-6">
          <h2 className="font-display text-2xl">Recent claims</h2>
          <ul className="mt-4 space-y-3">
            {recent.map((claim) => (
              <li key={claim.id} className="rounded-xl bg-ink/40 px-3 py-2">
                <p className="font-semibold">{claim.title}</p>
                <p className="text-xs text-muted">
                  {GAME.actions[claim.type].label} · {claim.status.toLowerCase()}
                  {claim.status === "APPROVED" ? ` · +${claim.xpAwarded} XP` : ""}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-ink/40 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="font-display text-2xl text-gold-2">{value}</p>
    </div>
  );
}
