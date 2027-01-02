import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { RankBadge } from "@/components/RankBadge";
import { XpBar } from "@/components/XpBar";
import { HeroShip } from "@/components/three/HeroShip";
import { EmptyState } from "@/components/pirate/EmptyState";
import { Medal } from "@/components/pirate/Medal";
import { PromotionWatcher } from "@/components/pirate/PromotionModal";
import { reconcileMemberProgress } from "@/lib/guild/progress";
import { currentSeason } from "@/lib/guild/seasons";
import { GAME } from "@/config/game";
import { seasonFlavor } from "@/lib/pirate/display";
import { plural } from "@/lib/pirate/copy";

export default async function GuildHallPage() {
  const user = await requireUser();
  const progress = await reconcileMemberProgress(user.id);
  const season = await currentSeason();
  const [fresh, badges, pending, recent, seasonXp, flags] = await Promise.all([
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
    prisma.kudos.findMany({
      where: { toUserId: user.id },
      include: { fromUser: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PromotionWatcher userId={fresh.id} lifetimeXp={fresh.lifetimeXp} />
      <section className="relative">
        <HeroShip />
        <div className="absolute inset-0 flex flex-col justify-end p-6">
          <p className="font-flavor text-gold-2">{seasonFlavor(season.quarter, season.name)}</p>
          <h1 className="font-display text-4xl">Welcome aboard, {fresh.name.split(" ")[0]}</h1>
          <p className="mt-2 max-w-xl text-parchment">
            Learn, build, share, and get recognized. Caps keep the voyage friendly.
          </p>
        </div>
      </section>

      <section className="wood-panel p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl">Yer voyage</h2>
            <p className="mt-2 text-muted">
              {plural(progress.streak, "week")} voyage · {plural(progress.freezesRemaining, "anchor")} left this season
            </p>
          </div>
          <RankBadge lifetimeXp={fresh.lifetimeXp} size="lg" />
        </div>
        <div className="mt-6">
          <XpBar lifetimeXp={fresh.lifetimeXp} />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <Stat label={`${season.name} doubloons`} value={String(seasonXp._sum.amount ?? 0)} />
          <Stat label="Voyage weeks" value={`${progress.streak}`} />
          <Stat label="Anchors left" value={String(progress.freezesRemaining)} />
          <Stat label="Deeds in the log" value={String(pending)} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/log" className="btn btn-gold">
            Log a deed
          </Link>
          <Link href="/challenges" className="btn btn-teal">
            Open quests
          </Link>
          <Link href="/settings" className="btn btn-ghost">
            Ship&apos;s settings
          </Link>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="wood-panel p-6">
          <h2 className="font-display text-2xl">Medal wall</h2>
          {badges.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No medals yet"
                body="Yer logbook is empty. Every great pirate starts with a first deed."
                href="/log"
                cta="Log a deed"
              />
            </div>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {badges.map((item) => (
                <li key={item.badgeId}>
                  <Medal slug={item.badge.slug} fallbackName={item.badge.name} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="parchment p-6">
          <h2 className="font-display text-2xl text-ink-900">Recent deeds</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-ink-600">Yer logbook is empty. Every great pirate starts with a first deed.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recent.map((claim) => (
                <li key={claim.id} className="rounded-xl bg-white/40 px-3 py-2">
                  <p className="font-semibold text-ink-900">{claim.title}</p>
                  <p className="text-xs text-ink-600">
                    {GAME.actions[claim.type].pirateLabel} · {claim.status.toLowerCase()}
                    {claim.status === "APPROVED" ? ` · +${claim.xpAwarded} doubloons` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mt-6 font-display text-xl text-ink-900">Flags raised for ye</h3>
          {flags.length === 0 ? (
            <p className="mt-2 text-ink-600">No flags raised yet. Spot a crewmate doing great work?</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm text-ink-900">
              {flags.map((flag) => (
                <li key={flag.id}>
                  {flag.fromUser.name}: {flag.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-sea-950/40 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="font-display text-2xl text-gold-2">{value}</p>
    </div>
  );
}
