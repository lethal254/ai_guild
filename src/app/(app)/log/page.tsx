import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { logActivity } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { GAME } from "@/config/game";
import { ACTIVITY_TYPES } from "@/lib/game/types";

export default async function LogPage() {
  const user = await requireUser();
  const teammates = await prisma.user.findMany({
    where: { id: { not: user.id } },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="card p-6">
        <h1 className="font-display text-3xl">Log an activity</h1>
        <p className="mt-2 text-muted">
          Every XP claim needs proof: a link, a teammate confirmation, or a note a host can approve.
        </p>
        <ActionForm action={logActivity} className="mt-6 space-y-4">
          <label className="block text-sm">
            Activity
            <select className="field mt-1" name="type" defaultValue="ATTEND_SESSION">
              {ACTIVITY_TYPES.filter((type) => type !== "COMPLETE_CHALLENGE").map((type) => (
                <option key={type} value={type}>
                  {GAME.actions[type].label} · {GAME.actions[type].xp} XP
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Title
            <input className="field mt-1" name="title" required placeholder="Prompt clinic notes" />
          </label>
          <label className="block text-sm">
            What happened
            <textarea className="field mt-1 min-h-24" name="description" />
          </label>
          <label className="block text-sm">
            Date
            <input className="field mt-1" type="date" name="occurredOn" defaultValue={today} />
          </label>
          <label className="block text-sm">
            Proof link
            <input className="field mt-1" name="proofUrl" placeholder="https://" />
          </label>
          <label className="block text-sm">
            Teammate confirmation
            <select className="field mt-1" name="teammateId" defaultValue="">
              <option value="">None</option>
              {teammates.map((mate) => (
                <option key={mate.id} value={mate.id}>
                  {mate.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Note for the host
            <textarea className="field mt-1 min-h-20" name="proofNote" />
          </label>
          <button className="btn btn-gold" type="submit">
            Submit for review
          </button>
        </ActionForm>
      </section>
      <aside className="card p-6">
        <h2 className="font-display text-2xl">XP and caps</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {ACTIVITY_TYPES.map((type) => (
            <li key={type} className="rounded-xl bg-ink/40 px-3 py-2">
              <p className="font-semibold">
                {GAME.actions[type].label} · {GAME.actions[type].xp} XP
              </p>
              <p className="text-muted">
                {GAME.actions[type].weeklyCap}/week · {GAME.actions[type].seasonCap}/season
              </p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
