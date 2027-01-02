import Link from "next/link";
import { signOut } from "@/app/actions";
import { SoundToggle } from "@/components/sound/SoundToggle";
import { canReview, type SessionUser } from "@/lib/auth/session";
import { rankForXp } from "@/lib/game/ranks";
import { rankDisplayName } from "@/lib/pirate/display";
import { plural } from "@/lib/pirate/copy";

const LINKS = [
  { href: "/guild", label: "Ship", aria: "Ship (home)" },
  { href: "/log", label: "Log a deed", aria: "Log a deed (activity)" },
  { href: "/challenges", label: "Quests", aria: "Quests (challenges)" },
  { href: "/kudos", label: "Raise a flag", aria: "Raise a flag (kudos)" },
  { href: "/leaderboards", label: "Bounty board", aria: "Bounty board (leaderboards)" },
  { href: "/members", label: "Crew", aria: "Crew (members)" },
];

export function Nav({
  user,
  doubloons,
  voyageWeeks,
  anchors,
}: {
  user: SessionUser;
  doubloons: number;
  voyageWeeks: number;
  anchors: number;
}) {
  return (
    <header className="border-b border-gold/30 bg-sea-900/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/guild" className="font-display text-2xl text-gold-2">
          AI Guild
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm" aria-label="Main">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} aria-label={link.aria} className="text-muted hover:text-cream">
              {link.label}
            </Link>
          ))}
          {canReview(user.role) ? (
            <Link href="/review" aria-label="Captain's log (review queue)" className="text-gold hover:text-gold-2">
              Captain&apos;s log
            </Link>
          ) : null}
          {user.role === "ADMIN" ? (
            <Link href="/admin" className="text-gold hover:text-gold-2">
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="hud-chip" aria-label={`${doubloons} doubloons (XP)`} title="Doubloons (XP)">
            ● {doubloons}
          </span>
          <span className="hud-chip" aria-label={`${voyageWeeks} week voyage (streak)`} title="Voyage weeks">
            ▴ {voyageWeeks}w
          </span>
          <span className="hud-chip" aria-label={`${plural(anchors, "anchor")} left (streak freezes)`} title="Anchors (streak freezes)">
            ⚓ {anchors}
          </span>
          <SoundToggle />
          <Link href={`/members/${user.id}`} className="text-right">
            <span className="block font-semibold">{user.name}</span>
            <span className="text-muted">{rankDisplayName(rankForXp(user.lifetimeXp))}</span>
          </Link>
          <form action={signOut}>
            <button className="btn btn-ghost px-3 py-1.5 text-xs" type="submit">
              Leave ship
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
