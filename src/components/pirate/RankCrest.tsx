import Image from "next/image";
import { rankForXp } from "@/lib/game/ranks";
import { rankDisplayName, rankLegacyLabel } from "@/lib/pirate/display";

const CREST_SRC: Record<string, string> = {
  curious: "/assets/pirate/rank-crest-deckhand.webp",
  champion: "/assets/pirate/rank-crest-captain.webp",
  "guild-sage": "/assets/pirate/rank-crest-pirate-legend.webp",
};

export function RankCrest({
  lifetimeXp,
  size = 72,
  showLegacy = false,
  tone = "sea",
}: {
  lifetimeXp: number;
  size?: number;
  showLegacy?: boolean;
  tone?: "sea" | "parchment";
}) {
  const rank = rankForXp(lifetimeXp);
  const src = CREST_SRC[rank.slug];
  return (
    <div className="flex items-center gap-3">
      {src ? (
        <Image src={src} alt={`${rankDisplayName(rank)} rank crest`} width={size} height={size} />
      ) : (
        <DrawnCrest slug={rank.slug} size={size} label={rankDisplayName(rank)} />
      )}
      <div>
        <p className={`font-display text-2xl leading-none ${tone === "parchment" ? "text-ink-900" : "text-gold-2"}`}>
          {rankDisplayName(rank)}
        </p>
        <p className={`text-sm ${tone === "parchment" ? "text-ink-600" : "text-muted"}`}>
          {showLegacy ? rankLegacyLabel(rank) : `${lifetimeXp} doubloons (XP)`}
        </p>
      </div>
    </div>
  );
}

function DrawnCrest({ slug, size, label }: { slug: string; size: number; label: string }) {
  const accent =
    slug === "tinkerer" ? "#6FD3C4" : slug === "builder" ? "#E0A93B" : slug === "artisan" ? "#E8745B" : "#F4D27A";
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" role="img" aria-label={`${label} rank crest`}>
      <circle cx="48" cy="48" r="44" fill="#0B2540" stroke="#C9A96E" strokeWidth="6" />
      <circle cx="48" cy="48" r="34" fill="#12365A" stroke={accent} strokeWidth="3" />
      {slug === "tinkerer" ? (
        <>
          <path d="M30 58c8-16 28-16 36 0" fill="none" stroke={accent} strokeWidth="4" />
          <rect x="40" y="34" width="16" height="18" rx="3" fill="#E0A93B" />
        </>
      ) : null}
      {slug === "builder" ? (
        <>
          <path d="M28 62 L48 28 L68 62 Z" fill="#F6EBD3" />
          <path d="M48 28 V62" stroke="#6B4226" strokeWidth="3" />
        </>
      ) : null}
      {slug === "artisan" ? (
        <>
          <circle cx="48" cy="40" r="8" fill={accent} />
          <path d="M48 48 v18" stroke="#F4D27A" strokeWidth="4" />
          <path d="M36 66 h24" stroke="#C9A96E" strokeWidth="4" />
        </>
      ) : null}
      {slug === "mentor" ? (
        <>
          <circle cx="48" cy="46" r="14" fill="none" stroke={accent} strokeWidth="4" />
          <path d="M48 32 v28 M34 46 h28" stroke="#F6EBD3" strokeWidth="3" />
        </>
      ) : null}
    </svg>
  );
}
