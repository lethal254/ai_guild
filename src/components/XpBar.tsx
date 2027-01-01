import { rankProgress } from "@/lib/game/ranks";

export function XpBar({ lifetimeXp }: { lifetimeXp: number }) {
  const progress = rankProgress(lifetimeXp);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span>{progress.current.name}</span>
        <span>{progress.next ? `${progress.next.name} at ${progress.next.minXp} XP` : "Max rank"}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-ink">
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal to-gold"
          style={{ width: `${Math.round(progress.ratio * 100)}%` }}
        />
      </div>
    </div>
  );
}
