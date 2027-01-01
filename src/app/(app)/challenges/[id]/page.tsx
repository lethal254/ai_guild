import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { submitChallenge } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";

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
      <section className="card p-6">
        <p className="text-sm text-teal">Hosted by {challenge.createdBy.name}</p>
        <h1 className="font-display text-3xl">{challenge.title}</h1>
        <p className="mt-3 max-w-3xl text-muted">{challenge.description}</p>
      </section>

      <section className="card p-6">
        <h2 className="font-display text-2xl">Your entry</h2>
        {mine ? (
          <p className="mt-3">
            Submitted:{" "}
            <a className="text-gold underline" href={mine.url} target="_blank" rel="noreferrer">
              {mine.title}
            </a>{" "}
            · {mine.status.toLowerCase()}
          </p>
        ) : (
          <ActionForm action={submitChallenge} className="mt-4 space-y-3">
            <input type="hidden" name="challengeId" value={challenge.id} />
            <input className="field" name="title" placeholder="Entry title" required />
            <input className="field" name="url" placeholder="https://" required />
            <textarea className="field min-h-20" name="notes" placeholder="Optional notes" />
            <button className="btn btn-gold" type="submit">
              Submit entry
            </button>
          </ActionForm>
        )}
      </section>

      <section className="card p-6">
        <h2 className="font-display text-2xl">Guild entries</h2>
        <ul className="mt-4 space-y-3">
          {challenge.submissions.map((entry) => (
            <li key={entry.id} className="rounded-xl bg-ink/40 px-3 py-2">
              <a className="font-semibold text-gold" href={entry.url} target="_blank" rel="noreferrer">
                {entry.title}
              </a>
              <p className="text-sm text-muted">
                {entry.user.name} · {entry.status.toLowerCase()}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
