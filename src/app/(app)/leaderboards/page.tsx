import Link from "next/link";
import { getLeaderboards, type BoardRow } from "@/lib/guild/leaderboards";

export default async function LeaderboardsPage() {
  const boards = await getLeaderboards();
  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h1 className="font-display text-3xl">Leaderboards</h1>
        <p className="mt-2 text-muted">
          {boards.season.name} boards reset each quarter. Lifetime rank never does. Members can opt out.
        </p>
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <Board title={`${boards.season.name} season`} rows={boards.seasonBoard} unit="XP" />
        <Board title="Rookie board" rows={boards.rookieBoard} unit="XP" />
        <Board title="Most helpful" rows={boards.helpfulBoard} unit="kudos" />
        <Board title="All-time" rows={boards.allTimeBoard} unit="XP" />
      </div>
    </div>
  );
}

function Board({ title, rows, unit }: { title: string; rows: BoardRow[]; unit: string }) {
  return (
    <section className="card p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-muted">No scores yet.</p>
      ) : (
        <ol className="mt-4 space-y-2">
          {rows.map((row, index) => (
            <li key={row.userId} className="flex items-center justify-between rounded-xl bg-ink/40 px-3 py-2">
              <div>
                <Link href={`/members/${row.userId}`} className="font-semibold hover:text-gold">
                  {index + 1}. {row.name}
                </Link>
                <p className="text-xs text-muted">{row.rankName}</p>
              </div>
              <p className="font-display text-xl text-gold-2">
                {row.score} {unit}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
