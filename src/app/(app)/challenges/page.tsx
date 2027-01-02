import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { canReview, requireUser } from "@/lib/auth/session";
import { createChallenge } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { EmptyState } from "@/components/pirate/EmptyState";

export default async function ChallengesPage() {
  const user = await requireUser();
  const challenges = await prisma.challenge.findMany({
    include: { submissions: true, createdBy: true },
    orderBy: { startsAt: "desc" },
  });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <section className="wood-panel flex flex-wrap items-center gap-4 p-6">
        <Image src="/assets/pirate/treasure-chest-closed.webp" alt="" width={88} height={88} />
        <div>
          <h1 className="font-display text-4xl">Quests</h1>
          <p className="mt-2 text-muted">
            Captains post a monthly quest. Submit a link. Doubloons land after the seal.
          </p>
        </div>
      </section>

      {canReview(user.role) ? (
        <section className="parchment p-6">
          <h2 className="font-display text-2xl text-ink-900">Post a quest</h2>
          <ActionForm action={createChallenge} className="mt-4 grid gap-3 md:grid-cols-2" successSound="scroll">
            <input className="field" name="title" placeholder="Title" required />
            <input className="field" name="startsAt" type="date" defaultValue={today} required />
            <textarea className="field md:col-span-2 min-h-20" name="description" placeholder="Brief" required />
            <input className="field" name="endsAt" type="date" required />
            <button className="btn btn-gold" type="submit">
              Publish quest
            </button>
          </ActionForm>
        </section>
      ) : null}

      {challenges.length === 0 ? (
        <EmptyState title="No quests yet" body="No treasures found yet. Will yours be the first?" />
      ) : (
        <div className="grid gap-4">
          {challenges.map((challenge) => (
            <Link key={challenge.id} href={`/challenges/${challenge.id}`} className="parchment block p-5">
              <p className="text-sm text-ink-600">
                {challenge.startsAt.toISOString().slice(0, 10)} → {challenge.endsAt.toISOString().slice(0, 10)}
              </p>
              <h2 className="font-display text-2xl text-ink-900">{challenge.title}</h2>
              <p className="mt-2 text-ink-600">{challenge.description}</p>
              <p className="mt-3 text-sm text-ink-900">
                {challenge.submissions.length} treasures found · posted by {challenge.createdBy.name}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
