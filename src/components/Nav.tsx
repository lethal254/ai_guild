import Link from "next/link";
import { signOut } from "@/app/actions";
import { canReview, type SessionUser } from "@/lib/auth/session";
import { rankForXp } from "@/lib/game/ranks";

const LINKS = [
  { href: "/guild", label: "Hall" },
  { href: "/log", label: "Log" },
  { href: "/challenges", label: "Challenges" },
  { href: "/kudos", label: "Kudos" },
  { href: "/leaderboards", label: "Boards" },
  { href: "/members", label: "Members" },
];

export function Nav({ user }: { user: SessionUser }) {
  return (
    <header className="border-b border-line/80 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/guild" className="font-display text-xl text-gold-2">
          AI Guild
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted hover:text-cream">
              {link.label}
            </Link>
          ))}
          {canReview(user.role) ? (
            <Link href="/review" className="text-gold hover:text-gold-2">
              Review
            </Link>
          ) : null}
          {user.role === "ADMIN" ? (
            <Link href="/admin" className="text-gold hover:text-gold-2">
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <Link href={`/members/${user.id}`} className="text-right">
            <span className="block font-semibold">{user.name}</span>
            <span className="text-muted">{rankForXp(user.lifetimeXp).name}</span>
          </Link>
          <form action={signOut}>
            <button className="btn btn-ghost px-3 py-1.5 text-xs" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
