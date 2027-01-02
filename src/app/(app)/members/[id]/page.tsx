import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { RankBadge } from "@/components/RankBadge";
import { XpBar } from "@/components/XpBar";
import { Medal } from "@/components/pirate/Medal";
import { GAME } from "@/config/game";

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await prisma.user.findUnique({
    where: { id },
    include: {
      badges: { include: { badge: true } },
      streak: true,
      claims: {
        where: { status: "APPROVED", type: { in: ["SHIP_PROJECT", "DEMO_PROJECT", "SHARE_WORK"] } },
        orderBy: { occurredOn: "desc" },
      },
      kudosReceived: true,
    },
  });
  if (!member) notFound();

  return (
    <div className="space-y-6">
      <section className="wood-panel p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-teal">{member.role.toLowerCase()}</p>
            <h1 className="font-display text-4xl">{member.name}</h1>
            <p className="mt-1 text-muted">{member.title ?? "Crewmate"}</p>
            {member.bio ? <p className="mt-3 max-w-2xl">{member.bio}</p> : null}
          </div>
          <RankBadge lifetimeXp={member.lifetimeXp} size="lg" />
        </div>
        <div className="mt-6">
          <XpBar lifetimeXp={member.lifetimeXp} />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <Stat label="Doubloons" value={String(member.lifetimeXp)} />
          <Stat label="Voyage weeks" value={String(member.streak?.currentStreak ?? 0)} />
          <Stat label="Flags received" value={String(member.kudosReceived.length)} />
          <Stat label="Joined" value={member.joinedAt.toISOString().slice(0, 10)} />
        </div>
        {member.showOnLeaderboard ? null : (
          <p className="mt-3 text-sm text-muted">Hidden from the bounty board</p>
        )}
      </section>

      <section className="wood-panel p-6">
        <h2 className="font-display text-2xl">Medal wall</h2>
        {member.badges.length === 0 ? (
          <p className="mt-3 text-muted">No medals yet. First ships, demos, and helps unlock them.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {member.badges.map((item) => (
              <li key={item.badgeId}>
                <Medal slug={item.badge.slug} fallbackName={item.badge.name} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="parchment p-6">
        <h2 className="font-display text-2xl text-ink-900">Logbook</h2>
        {member.claims.length === 0 ? (
          <p className="mt-3 text-ink-600">Approved ships, demos, and shares will show up here.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {member.claims.map((claim) => (
              <li key={claim.id} className="rounded-xl bg-white/40 px-3 py-2">
                <p className="font-semibold text-ink-900">{claim.title}</p>
                <p className="text-xs text-ink-600">{GAME.actions[claim.type].pirateLabel}</p>
                {claim.proofUrl ? (
                  <a className="text-sm underline" href={claim.proofUrl} target="_blank" rel="noreferrer">
                    {claim.proofUrl}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-sea-950/40 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="font-display text-xl text-gold-2">{value}</p>
    </div>
  );
}
