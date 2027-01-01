import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requestMagicLink, devSignIn } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { devLoginEnabled, getCurrentUser } from "@/lib/auth/session";
import { rankForXp } from "@/lib/game/ranks";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/guild");

  const params = await searchParams;
  const demoUsers = devLoginEnabled()
    ? await prisma.user.findMany({ orderBy: { name: "asc" } })
    : [];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-12">
      <section className="card p-8">
        <p className="text-sm uppercase tracking-[0.2em] text-teal">Workplace AI Guild</p>
        <h1 className="mt-3 max-w-2xl font-display text-4xl leading-tight md:text-5xl">
          Learn, build, share, and get recognized.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          A friendly game layer for busy workmates. Log what you did, hosts confirm it, and the
          guild celebrates progress without turning learning into a knife fight.
        </p>
        <div className="mt-6 grid gap-3 text-sm text-muted md:grid-cols-4">
          {["Learn", "Build", "Share", "Recognized"].map((step, index) => (
            <div key={step} className="rounded-2xl border border-line bg-ink/40 px-4 py-3">
              <span className="text-gold">{index + 1}.</span> {step}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-2xl">Sign in</h2>
          <p className="mt-2 text-sm text-muted">
            Use the email on the guild roster. Magic links stay swappable for org sign-in later.
          </p>
          {params.error ? (
            <p className="mt-3 text-sm text-rose">That sign-in link is invalid or expired.</p>
          ) : null}
          <ActionForm action={requestMagicLink} className="mt-4 space-y-3">
            <input className="field" type="email" name="email" placeholder="you@example.guild" required />
            <button className="btn btn-gold" type="submit">
              Send magic link
            </button>
          </ActionForm>
        </div>

        {demoUsers.length > 0 ? (
          <div className="card p-6">
            <h2 className="font-display text-2xl">Local demo roster</h2>
            <p className="mt-2 text-sm text-muted">
              Sample people only. Use these to try member, host, and admin flows.
            </p>
            <ul className="mt-4 space-y-2">
              {demoUsers.map((member) => (
                <li key={member.id} className="flex items-center justify-between gap-3 rounded-xl bg-ink/40 px-3 py-2">
                  <div>
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-xs text-muted">
                      {member.role.toLowerCase()} · {rankForXp(member.lifetimeXp).name} · {member.email}
                    </p>
                  </div>
                  <form action={devSignIn}>
                    <input type="hidden" name="userId" value={member.id} />
                    <button className="btn btn-teal px-3 py-1.5 text-xs" type="submit">
                      Enter
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}
