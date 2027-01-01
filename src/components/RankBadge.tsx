import { rankForXp } from "@/lib/game/ranks";

const TONES: Record<string, string> = {
  curious: "from-slate-400 to-slate-600",
  tinkerer: "from-teal-300 to-teal-700",
  builder: "from-amber-300 to-amber-700",
  artisan: "from-orange-300 to-orange-700",
  mentor: "from-emerald-300 to-emerald-700",
  champion: "from-yellow-200 to-yellow-600",
  "guild-sage": "from-fuchsia-200 to-amber-500",
};

export function RankBadge({
  lifetimeXp,
  size = "md",
}: {
  lifetimeXp: number;
  size?: "sm" | "md" | "lg";
}) {
  const rank = rankForXp(lifetimeXp);
  const dim = size === "lg" ? "h-16 w-16 text-lg" : size === "sm" ? "h-9 w-9 text-xs" : "h-12 w-12 text-sm";
  return (
    <div className="flex items-center gap-3">
      <div
        className={`grid ${dim} place-items-center rounded-2xl bg-gradient-to-br ${TONES[rank.slug]} font-display font-bold text-ink shadow-lg`}
        title={rank.blurb}
      >
        {rank.name.slice(0, 1)}
      </div>
      <div>
        <p className="font-display text-lg leading-none">{rank.name}</p>
        <p className="text-sm text-muted">{lifetimeXp} lifetime XP</p>
      </div>
    </div>
  );
}
