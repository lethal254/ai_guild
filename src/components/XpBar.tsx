import { rankProgress } from "@/lib/game/ranks";
import { rankDisplayName } from "@/lib/pirate/display";

export function XpBar({ lifetimeXp }: { lifetimeXp: number }) {
  const progress = rankProgress(lifetimeXp);
  const remaining = progress.next ? progress.next.minXp - lifetimeXp : 0;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span>{rankDisplayName(progress.current)}</span>
        <span>
          {progress.next
            ? `${remaining} doubloons to ${rankDisplayName(progress.next)}`
            : "Highest rank on the ship"}
        </span>
      </div>
      <div
        className="relative h-4 overflow-hidden rounded-full"
        style={{
          background:
            "repeating-linear-gradient(135deg, #c9a96e 0 8px, #6b4226 8px 16px)",
        }}
        aria-label={`${lifetimeXp} doubloons (XP)`}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal to-gold"
          style={{ width: `${Math.round(progress.ratio * 100)}%` }}
        />
        <span
          className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-gold-2 shadow"
          style={{ left: `calc(${Math.round(progress.ratio * 100)}% - 6px)` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
