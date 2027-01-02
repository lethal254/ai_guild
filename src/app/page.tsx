import Image from "next/image";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requestMagicLink, devSignIn } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { HeroShip } from "@/components/three/HeroShip";
import { devLoginEnabled, getCurrentUser } from "@/lib/auth/session";
import { rankForXp } from "@/lib/game/ranks";
import { rankDisplayName } from "@/lib/pirate/display";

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
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10">
      <section className="relative">
        <HeroShip tall />
        <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
          <p className="font-flavor text-gold-2">The crew that learns, builds and sails together</p>
          <h1 className="mt-2 font-display text-5xl text-parchment md:text-6xl">AI Guild</h1>
          <p className="mt-3 max-w-xl text-lg text-parchment">
            Ahoy! Welcome aboard the Guild Galleon. Log deeds, earn doubloons, and raise a flag for yer crewmates.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-[0.8fr_1.2fr]">
        <div className="flex items-end justify-center">
          <Image
            src="/assets/pirate/mascot-pirate-waving.webp"
            alt="Guild mascot waving hello"
            width={220}
            height={220}
          />
        </div>
        <div className="parchment p-6">
          <h2 className="font-display text-3xl text-ink-900">Come aboard</h2>
          <p className="mt-2 text-ink-600">
            Use the email on the guild roster. Magic links stay swappable for org sign-in later.
          </p>
          {params.error ? (
            <p className="mt-3 text-sm text-rose">That sign-in link is invalid or expired.</p>
          ) : null}
          <ActionForm action={requestMagicLink} className="mt-4 space-y-3" successSound="click">
            <input className="field" type="email" name="email" placeholder="you@example.guild" required />
            <button className="btn btn-gold" type="submit">
              Come aboard
            </button>
          </ActionForm>
        </div>
      </section>

      {demoUsers.length > 0 ? (
        <section className="wood-panel p-6">
          <h2 className="font-display text-2xl">Local demo crew</h2>
          <p className="mt-2 text-sm text-muted">
            Sample people only. Use these to try crewmate, host, and admin flows.
          </p>
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {demoUsers.map((member) => (
              <li key={member.id} className="flex items-center justify-between gap-3 rounded-xl bg-sea-950/50 px-3 py-2">
                <div>
                  <p className="font-semibold">{member.name}</p>
                  <p className="text-xs text-muted">
                    {member.role.toLowerCase()} · {rankDisplayName(rankForXp(member.lifetimeXp))} · {member.email}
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
        </section>
      ) : null}
    </main>
  );
}
