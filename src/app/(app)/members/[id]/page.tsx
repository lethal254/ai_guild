import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { RankBadge } from "@/components/RankBadge";
import { XpBar } from "@/components/XpBar";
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
    },
  });
  if (!member) notFound();

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-teal">{member.role.toLowerCase()}</p>
            <h1 className="font-display text-4xl">{member.name}</h1>
            <p className="mt-1 text-muted">{member.title ?? "Guild member"}</p>
            {member.bio ? <p className="mt-3 max-w-2xl">{member.bio}</p> : null}
          </div>
          <RankBadge lifetimeXp={member.lifetimeXp} size="lg" />
        </div>
        <div className="mt-6">
          <XpBar lifetimeXp={member.lifetimeXp} />
        </div>
        <p className="mt-4 text-sm text-muted">
          Streak {member.streak?.currentStreak ?? 0} weeks · joined {member.joinedAt.toISOString().slice(0, 10)}
          {member.showOnLeaderboard ? "" : " · hidden from leaderboards"}
        </p>
      </section>

      <section className="card p-6">
        <h2 className="font-display text-2xl">Badges</h2>
        {member.badges.length === 0 ? (
          <p className="mt-3 text-muted">No badges yet. First ships, demos, and helps unlock them.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-3">
            {member.badges.map((item) => (
              <li key={item.badgeId} className="rounded-2xl border border-line bg-ink/40 px-3 py-2">
                {item.badge.icon} {item.badge.name}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-6">
        <h2 className="font-display text-2xl">Shipped and shared work</h2>
        {member.claims.length === 0 ? (
          <p className="mt-3 text-muted">Approved ships, demos, and shares will show up here.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {member.claims.map((claim) => (
              <li key={claim.id} className="rounded-xl bg-ink/40 px-3 py-2">
                <p className="font-semibold">{claim.title}</p>
                <p className="text-xs text-muted">{GAME.actions[claim.type].label}</p>
                {claim.proofUrl ? (
                  <a className="text-sm text-gold underline" href={claim.proofUrl} target="_blank" rel="noreferrer">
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
