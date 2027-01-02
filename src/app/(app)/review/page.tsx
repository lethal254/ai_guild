import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { canReview, requireUser } from "@/lib/auth/session";
import { reviewClaim } from "@/app/actions";
import { Celebrate } from "@/components/Celebrate";
import { EmptyState } from "@/components/pirate/EmptyState";
import { GAME } from "@/config/game";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ celebrate?: string; xp?: string; who?: string; rankup?: string; badge?: string }>;
}) {
  const user = await requireUser();
  if (!canReview(user.role)) redirect("/guild");
  const params = await searchParams;
  const claims = await prisma.activityClaim.findMany({
    where: { status: "PENDING" },
    include: { user: true, teammate: true },
    orderBy: { createdAt: "asc" },
  });

  const celebrateLabel = params.celebrate
    ? `Deed sealed for ${params.who ?? "a crewmate"}! +${params.xp ?? "0"} doubloons${params.rankup ? " and a promotion" : ""}${params.badge ? " plus a medal" : ""}.`
    : undefined;

  return (
    <div className="space-y-6">
      <Celebrate show={params.celebrate === "1"} label={celebrateLabel} />
      <section className="parchment p-6">
        <h1 className="font-display text-3xl text-ink-900">Captain&apos;s log</h1>
        <p className="mt-2 text-ink-600">
          {claims.length === 0
            ? "All deeds sealed. The log is clear, captain."
            : `${claims.length} deeds await the captain's seal.`}
        </p>
      </section>
      {claims.length === 0 ? (
        <EmptyState
          title="The log is clear"
          body="All deeds sealed. The log is clear, captain."
        />
      ) : (
        claims.map((claim) => (
          <article key={claim.id} className="parchment p-5">
            <p className="text-sm text-ink-600">{GAME.actions[claim.type].pirateLabel}</p>
            <h2 className="font-display text-2xl text-ink-900">{claim.title}</h2>
            <p className="text-sm text-ink-600">
              {claim.user.name} · {claim.occurredOn.toISOString().slice(0, 10)} · {claim.proofKind.toLowerCase().replaceAll("_", " ")}
            </p>
            {claim.description ? <p className="mt-2 text-ink-900">{claim.description}</p> : null}
            {claim.proofUrl ? (
              <p className="mt-2 text-sm text-ink-900">
                Proof:{" "}
                <a className="underline" href={claim.proofUrl} target="_blank" rel="noreferrer">
                  {claim.proofUrl}
                </a>
              </p>
            ) : null}
            {claim.teammate ? <p className="mt-1 text-sm text-ink-900">Crewmate: {claim.teammate.name}</p> : null}
            {claim.proofNote ? <p className="mt-1 text-sm text-ink-600">{claim.proofNote}</p> : null}
            <form action={reviewClaim} className="mt-4 flex flex-wrap items-end gap-3">
              <input type="hidden" name="claimId" value={claim.id} />
              <label className="text-sm text-ink-900">
                Note
                <input className="field mt-1" name="reviewNote" />
              </label>
              <button className="btn btn-teal" name="decision" value="approve" type="submit">
                Seal it
              </button>
              <button className="btn btn-ghost text-ink-900" name="decision" value="reject" type="submit">
                Send back
              </button>
            </form>
          </article>
        ))
      )}
    </div>
  );
}
