import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { giveKudos } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";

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
      <section className="card p-6">
        <h1 className="font-display text-3xl">Give kudos</h1>
        <p className="mt-2 text-muted">
          Cheer a teammate. Kudos feed the Most Helpful board and never award XP.
        </p>
        <ActionForm action={giveKudos} className="mt-6 space-y-4">
          <label className="block text-sm">
            Teammate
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
          <label className="block text-sm">
            Note
            <textarea className="field mt-1 min-h-24" name="message" required placeholder="Thanks for unblocking my demo." />
          </label>
          <button className="btn btn-gold" type="submit">
            Send kudos
          </button>
        </ActionForm>
      </section>
      <section className="card p-6">
        <h2 className="font-display text-2xl">Recent cheer</h2>
        <ul className="mt-4 space-y-3">
          {recent.map((item) => (
            <li key={item.id} className="rounded-xl bg-ink/40 px-3 py-2">
              <p className="font-semibold">
                {item.fromUser.name} → {item.toUser.name}
              </p>
              <p className="text-sm text-muted">{item.message}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
