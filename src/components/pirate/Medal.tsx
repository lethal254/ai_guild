import Image from "next/image";
import { medalDisplayName } from "@/lib/pirate/display";

const MEDAL_ART: Record<string, string> = {
  helper: "/assets/pirate/badge-medal-helping-hand.webp",
  challenger: "/assets/pirate/badge-medal-compass.webp",
  "first-ship": "/assets/pirate/badge-medal-compass.webp",
};

export function Medal({
  slug,
  fallbackName,
  locked = false,
  progress,
}: {
  slug: string;
  fallbackName: string;
  locked?: boolean;
  progress?: string;
}) {
  const name = medalDisplayName(slug, fallbackName);
  const art = MEDAL_ART[slug];
  return (
    <div className={`rounded-2xl border p-3 ${locked ? "border-line opacity-70" : "border-gold/50"}`}>
      {art ? (
        <Image
          src={art}
          alt={locked ? "" : name}
          width={64}
          height={64}
          className={locked ? "grayscale" : ""}
        />
      ) : (
        <DrawnMedal slug={slug} label={name} locked={locked} />
      )}
      <p className="mt-2 font-semibold">{name}</p>
      {progress ? <p className="text-xs text-muted">{progress}</p> : null}
    </div>
  );
}

function DrawnMedal({ slug, label, locked }: { slug: string; label: string; locked: boolean }) {
  const fill = locked ? "#1D4E7A" : "#E0A93B";
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label={locked ? "" : label}>
      <circle cx="32" cy="34" r="20" fill="#0B2540" stroke={fill} strokeWidth="4" />
      <path d="M22 12 h20 l-4 12 h-12 z" fill={locked ? "#12365A" : "#1F9E8F"} />
      {slug === "first-demo" ? <circle cx="32" cy="34" r="7" fill="none" stroke={fill} strokeWidth="3" /> : null}
      {slug === "host" ? <rect x="27" y="26" width="10" height="16" rx="2" fill={fill} /> : null}
      {slug === "first-share" ? <path d="M24 34 h16 l-6 -8 v16 z" fill={fill} /> : null}
      {slug === "streak-4" || slug === "streak-8" ? (
        <path d="M18 40c6-8 10 0 16-6 6 6 10-2 14 4" fill="none" stroke={fill} strokeWidth="3" />
      ) : null}
      {slug === "kudos-giver" ? <path d="M26 24 v22 M26 24 h14 l-4 6 4 6 h-14" fill={fill} /> : null}
      {slug === "builder-rank" ? <path d="M22 30 h20 M22 36 h20 M22 42 h20" stroke={fill} strokeWidth="3" /> : null}
    </svg>
  );
}
