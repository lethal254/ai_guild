import Link from "next/link";
import { getLeaderboards, type BoardRow } from "@/lib/guild/leaderboards";
import { requireUser } from "@/lib/auth/session";
import { EmptyState } from "@/components/pirate/EmptyState";
import { SeasonGlobe } from "@/components/three/SeasonGlobe";
import { seasonFlavor } from "@/lib/pirate/display";

export default async function LeaderboardsPage() {
  const user = await requireUser();
  const boards = await getLeaderboards();
  const standing = boards.seasonBoard.findIndex((row) => row.userId === user.id);

  return (
    <div
      className="space-y-6 rounded-[1.2rem] p-4 md:p-6"
      style={{
        backgroundImage:
          "linear-gradient(rgba(7,26,43,.55), rgba(7,26,43,.72)), url('/assets/pirate/treasure-map-background.webp')",
        backgroundSize: "cover",
      }}
    >
      <section className="wood-panel flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h1 className="font-display text-4xl">Bounty board</h1>
          <p className="mt-2 text-muted">
            {seasonFlavor(boards.season.quarter, boards.season.name)} · {boards.weeksUntilPort} weeks till we make port.
            Lifetime rank never resets. Crew can opt out.
          </p>
        </div>
        <SeasonGlobe />
      </section>

      <section className="parchment p-5">
        <p className="font-semibold text-ink-900">
          {standing >= 0
            ? `Ye be #${standing + 1} with ${boards.seasonBoard[standing]?.score ?? 0} doubloons.`
            : user.lifetimeXp > 0
              ? "No season doubloons yet. Log a deed to climb this season's board."
              : "Log yer first deed to get on the bounty board."}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Board title={`${boards.season.name} season`} rows={boards.seasonBoard} unit="doubloons" podium />
        <Board title="Rookie board" rows={boards.rookieBoard} unit="doubloons" />
        <Board title="Most helpful" rows={boards.helpfulBoard} unit="flags" />
        <Board title="All-time" rows={boards.allTimeBoard} unit="doubloons" />
      </div>
    </div>
  );
}

function Board({
  title,
  rows,
  unit,
  podium = false,
}: {
  title: string;
  rows: BoardRow[];
  unit: string;
  podium?: boolean;
}) {
  const top = podium ? rows.slice(0, 3) : [];
  const rest = podium ? rows.slice(3) : rows;
  return (
    <section className="wood-panel p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      {rows.length === 0 ? (
        <div className="mt-3">
          <EmptyState title="The board is bare" body="The bounty board is bare. Be the first name on it!" href="/log" cta="Log a deed" />
        </div>
      ) : (
        <>
          {top.length > 0 ? (
            <ol className="mt-4 grid grid-cols-3 gap-2">
              {top.map((row, index) => (
                <li key={row.userId} className="parchment p-3 text-center">
                  <p className="text-xs font-bold tracking-widest text-ink-600">WANTED</p>
                  <p className="font-display text-xl text-ink-900">#{index + 1}</p>
                  <Link href={`/members/${row.userId}`} className="font-semibold text-ink-900">
                    {row.name}
                  </Link>
                  <p className="text-sm text-ink-600">
                    {row.score} {unit}
                  </p>
                </li>
              ))}
            </ol>
          ) : null}
          <ol className="mt-4 space-y-2">
            {rest.map((row, index) => (
              <li key={row.userId} className="flex items-center justify-between rounded-xl bg-sea-950/40 px-3 py-2">
                <div>
                  <Link href={`/members/${row.userId}`} className="font-semibold hover:text-gold">
                    {(podium ? index + 4 : index + 1)}. {row.name}
                  </Link>
                  <p className="text-xs text-muted">{row.rankName}</p>
                </div>
                <p className="font-display text-xl text-gold-2">
                  {row.score} {unit}
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
