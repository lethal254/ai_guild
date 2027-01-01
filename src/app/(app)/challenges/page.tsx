import Link from "next/link";
import { prisma } from "@/lib/db";
import { canReview, requireUser } from "@/lib/auth/session";
import { createChallenge } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";

export default async function ChallengesPage() {
  const user = await requireUser();
  const challenges = await prisma.challenge.findMany({
    include: { submissions: true, createdBy: true },
    orderBy: { startsAt: "desc" },
  });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h1 className="font-display text-3xl">Monthly challenges</h1>
        <p className="mt-2 text-muted">
          Hosts post a build prompt. Submit a link. XP lands after review.
        </p>
      </section>

      {canReview(user.role) ? (
        <section className="card p-6">
          <h2 className="font-display text-2xl">Post a challenge</h2>
          <ActionForm action={createChallenge} className="mt-4 grid gap-3 md:grid-cols-2">
            <input className="field" name="title" placeholder="Title" required />
            <input className="field" name="startsAt" type="date" defaultValue={today} required />
            <textarea className="field md:col-span-2 min-h-20" name="description" placeholder="Brief" required />
            <input className="field" name="endsAt" type="date" required />
            <button className="btn btn-gold" type="submit">
              Publish challenge
            </button>
          </ActionForm>
        </section>
      ) : null}

      <div className="grid gap-4">
        {challenges.map((challenge) => (
          <Link key={challenge.id} href={`/challenges/${challenge.id}`} className="card block p-5 hover:border-gold/50">
            <p className="text-sm text-teal">
              {challenge.startsAt.toISOString().slice(0, 10)} → {challenge.endsAt.toISOString().slice(0, 10)}
            </p>
            <h2 className="font-display text-2xl">{challenge.title}</h2>
            <p className="mt-2 text-muted">{challenge.description}</p>
            <p className="mt-3 text-sm">
              {challenge.submissions.length} entries · hosted by {challenge.createdBy.name}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
