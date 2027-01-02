import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { giveKudos } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { EmptyState } from "@/components/pirate/EmptyState";

export default async function KudosPage() {
  const user = await requireUser();
  const [members, recent] = await Promise.all([
    prisma.user.findMany({
      where: { id: { not: user.id } },
      orderBy: { name: "asc" },
    }),
    prisma.kudos.findMany({
      include: { fromUser: true, toUser: true },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="parchment p-6">
        <h1 className="font-display text-3xl text-ink-900">Raise a flag</h1>
        <p className="mt-2 text-ink-600">
          Cheer a crewmate. Flags feed the Most helpful bounty board and never award doubloons.
        </p>
        <ActionForm action={giveKudos} className="mt-6 space-y-4" successSound="flag">
          <label className="block text-sm text-ink-900">
            Crewmate
            <select className="field mt-1" name="toUserId" required defaultValue="">
              <option value="" disabled>
                Choose someone
              </option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-ink-900">
            Note
            <textarea className="field mt-1 min-h-24" name="message" required placeholder="Thanks for unblocking my demo." />
          </label>
          <button className="btn btn-gold" type="submit">
            Raise a flag
          </button>
        </ActionForm>
      </section>
      <section className="wood-panel p-6">
        <h2 className="font-display text-2xl">Flags in the wind</h2>
        {recent.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No flags yet" body="No flags raised yet. Spot a crewmate doing great work?" />
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {recent.map((item) => (
              <li key={item.id} className="pennant rounded-xl bg-sea-950/40 px-3 py-2">
                <p className="font-semibold">
                  {item.fromUser.name} → {item.toUser.name}
                </p>
                <p className="text-sm text-muted">{item.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
