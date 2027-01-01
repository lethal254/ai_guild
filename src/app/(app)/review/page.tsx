import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { canReview, requireUser } from "@/lib/auth/session";
import { reviewClaim } from "@/app/actions";
import { Celebrate } from "@/components/Celebrate";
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
    ? `${params.who ?? "Member"} earned ${params.xp ?? "0"} XP${params.rankup ? " and ranked up" : ""}${params.badge ? " plus a badge" : ""}.`
    : undefined;

  return (
    <div className="space-y-6">
      <Celebrate show={params.celebrate === "1"} label={celebrateLabel} />
      <section className="card p-6">
        <h1 className="font-display text-3xl">Review queue</h1>
        <p className="mt-2 text-muted">
          Approve proof, or send it back. Caps can still approve the activity with 0 XP.
        </p>
      </section>
      {claims.length === 0 ? (
        <p className="text-muted">The queue is clear. Nice hosting.</p>
      ) : (
        claims.map((claim) => (
          <article key={claim.id} className="card p-5">
            <p className="text-sm text-teal">{GAME.actions[claim.type].label}</p>
            <h2 className="font-display text-2xl">{claim.title}</h2>
            <p className="text-sm text-muted">
              {claim.user.name} · {claim.occurredOn.toISOString().slice(0, 10)} · {claim.proofKind.toLowerCase().replaceAll("_", " ")}
            </p>
            {claim.description ? <p className="mt-2">{claim.description}</p> : null}
            {claim.proofUrl ? (
              <p className="mt-2 text-sm">
                Proof:{" "}
                <a className="text-gold underline" href={claim.proofUrl} target="_blank" rel="noreferrer">
                  {claim.proofUrl}
                </a>
              </p>
            ) : null}
            {claim.teammate ? <p className="mt-1 text-sm">Teammate: {claim.teammate.name}</p> : null}
            {claim.proofNote ? <p className="mt-1 text-sm text-muted">{claim.proofNote}</p> : null}
            <form action={reviewClaim} className="mt-4 flex flex-wrap items-end gap-3">
              <input type="hidden" name="claimId" value={claim.id} />
              <label className="text-sm">
                Note
                <input className="field mt-1" name="reviewNote" />
              </label>
              <button className="btn btn-teal" name="decision" value="approve" type="submit">
                Approve
              </button>
              <button className="btn btn-ghost" name="decision" value="reject" type="submit">
                Reject
              </button>
            </form>
          </article>
        ))
      )}
    </div>
  );
}
