import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { submitChallenge } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { EmptyState } from "@/components/pirate/EmptyState";

export default async function ChallengeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: {
      createdBy: true,
      submissions: { include: { user: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!challenge) notFound();
  const mine = challenge.submissions.find((entry) => entry.userId === user.id);

  return (
    <div className="space-y-6">
      <section className="parchment p-6">
        <p className="text-sm text-ink-600">Posted by {challenge.createdBy.name}</p>
        <h1 className="font-display text-3xl text-ink-900">{challenge.title}</h1>
        <p className="mt-3 max-w-3xl text-ink-600">{challenge.description}</p>
      </section>

      <section className="wood-panel p-6">
        <h2 className="font-display text-2xl">Yer quest entry</h2>
        {mine ? (
          <p className="mt-3">
            Submitted:{" "}
            <a className="text-gold underline" href={mine.url} target="_blank" rel="noreferrer">
              {mine.title}
            </a>{" "}
            · {mine.status.toLowerCase()}
          </p>
        ) : (
          <ActionForm action={submitChallenge} className="mt-4 space-y-3" successSound="scroll">
            <input type="hidden" name="challengeId" value={challenge.id} />
            <input className="field" name="title" placeholder="Entry title" required />
            <input className="field" name="url" placeholder="https://" required />
            <textarea className="field min-h-20" name="notes" placeholder="Optional notes" />
            <button className="btn btn-gold" type="submit">
              Claim the treasure
            </button>
          </ActionForm>
        )}
      </section>

      <section className="wood-panel p-6">
        <div className="flex items-center gap-3">
          <Image src="/assets/pirate/gold-doubloons-pile.webp" alt="" width={56} height={56} />
          <h2 className="font-display text-2xl">Treasures found</h2>
        </div>
        {challenge.submissions.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No treasures yet" body="No treasures found yet. Will yours be the first?" />
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {challenge.submissions.map((entry) => (
              <li key={entry.id} className="rounded-xl bg-sea-950/40 px-3 py-2">
                <a className="font-semibold text-gold" href={entry.url} target="_blank" rel="noreferrer">
                  {entry.title}
                </a>
                <p className="text-sm text-muted">
                  {entry.user.name} · {entry.status.toLowerCase()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
