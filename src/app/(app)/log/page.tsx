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
      <section className="parchment p-6">
        <h1 className="font-display text-3xl text-ink-900">Log a deed</h1>
        <p className="mt-2 text-ink-600">
          Every doubloon claim needs proof: a link, a crewmate confirmation, or a note the captain can seal.
        </p>
        <ActionForm action={logActivity} className="mt-6 space-y-4" successSound="scroll" promptSound>
          <label className="block text-sm text-ink-900">
            Deed
            <select className="field mt-1" name="type" defaultValue="ATTEND_SESSION">
              {ACTIVITY_TYPES.filter((type) => type !== "COMPLETE_CHALLENGE").map((type) => (
                <option key={type} value={type}>
                  {GAME.actions[type].pirateLabel} · {GAME.actions[type].xp} doubloons
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-ink-900">
            Title
            <input className="field mt-1" name="title" required placeholder="Prompt clinic notes" />
          </label>
          <label className="block text-sm text-ink-900">
            What happened
            <textarea className="field mt-1 min-h-24" name="description" />
          </label>
          <label className="block text-sm text-ink-900">
            Date
            <input className="field mt-1" type="date" name="occurredOn" defaultValue={today} />
          </label>
          <label className="block text-sm text-ink-900">
            Proof link
            <input className="field mt-1" name="proofUrl" placeholder="https://" />
          </label>
          <label className="block text-sm text-ink-900">
            Crewmate confirmation
            <select className="field mt-1" name="teammateId" defaultValue="">
              <option value="">None</option>
              {teammates.map((mate) => (
                <option key={mate.id} value={mate.id}>
                  {mate.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-ink-900">
            Note for the captain
            <textarea className="field mt-1 min-h-20" name="proofNote" />
          </label>
          <button className="btn btn-gold" type="submit">
            Send to the captain&apos;s log
          </button>
        </ActionForm>
      </section>
      <aside className="wood-panel p-6">
        <h2 className="font-display text-2xl">Doubloons and caps</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {ACTIVITY_TYPES.map((type) => (
            <li key={type} className="rounded-xl bg-sea-950/40 px-3 py-2">
              <p className="font-semibold">
                {GAME.actions[type].pirateLabel} · {GAME.actions[type].xp} doubloons
              </p>
              <p className="text-muted">
                {GAME.actions[type].label} · {GAME.actions[type].weeklyCap}/week · {GAME.actions[type].seasonCap}/season
              </p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
