import Link from "next/link";
import { prisma } from "@/lib/db";
import { RankBadge } from "@/components/RankBadge";

export default async function MembersPage() {
  const members = await prisma.user.findMany({
    orderBy: { name: "asc" },
    include: { streak: true },
  });

  return (
    <div className="space-y-6">
      <section className="wood-panel p-6">
        <h1 className="font-display text-4xl">Crew cards</h1>
        <p className="mt-2 text-muted">Each card is a light logbook for sharing work.</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        {members.map((member) => (
          <Link key={member.id} href={`/members/${member.id}`} className="wood-panel flex items-center justify-between p-4">
            <div>
              <p className="font-display text-xl">{member.name}</p>
              <p className="text-sm text-muted">{member.title ?? member.role.toLowerCase()}</p>
            </div>
            <RankBadge lifetimeXp={member.lifetimeXp} size="sm" />
          </Link>
        ))}
      </div>
    </div>
  );
}
