"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { RankCrest } from "@/components/pirate/RankCrest";
import { cannonConfetti } from "@/components/Celebrate";
import { useSound } from "@/components/sound/SoundProvider";
import { rankForXp } from "@/lib/game/ranks";
import { rankDisplayName } from "@/lib/pirate/display";
import { prefersReducedMotion } from "@/lib/sound/prefs";

const TreasureChestCanvas = dynamic(
  () => import("@/components/three/TreasureChestCanvas").then((mod) => mod.TreasureChestCanvas),
  { ssr: false },
);

function promotionPending(userId: string, slug: string): boolean {
  if (typeof window === "undefined") return false;
  const key = `guild.seenRank.${userId}`;
  const seen = window.localStorage.getItem(key);
  if (!seen) {
    window.localStorage.setItem(key, slug);
    return false;
  }
  return seen !== slug;
}

export function PromotionWatcher({
  userId,
  lifetimeXp,
}: {
  userId: string;
  lifetimeXp: number;
}) {
  const rank = rankForXp(lifetimeXp);
  const [open, setOpen] = useState(() => promotionPending(userId, rank.slug));
  const { play } = useSound();

  useEffect(() => {
    if (!open) return;
    play("chest");
    play("cannon");
    cannonConfetti();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        window.localStorage.setItem(`guild.seenRank.${userId}`, rank.slug);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, play, rank.slug, userId]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-sea-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promotion-title"
    >
      <div className="parchment w-full max-w-md p-6 text-center">
        <p className="font-flavor text-ink-600">The chest is open</p>
        <h2 id="promotion-title" className="mt-2 font-display text-4xl text-ink-900">
          Ye be promoted to {rankDisplayName(rank)}!
        </h2>
        <div className="relative mx-auto mt-4 max-w-xs">
          {prefersReducedMotion() ? (
            <Image
              src="/assets/pirate/treasure-chest-open.webp"
              alt=""
              width={220}
              height={220}
              className="mx-auto"
            />
          ) : (
            <TreasureChestCanvas open />
          )}
        </div>
        <div className="mt-2 flex justify-center text-ink-900">
          <RankCrest lifetimeXp={lifetimeXp} size={88} showLegacy tone="parchment" />
        </div>
        <p className="sr-only" aria-live="polite">
          Promoted to {rankDisplayName(rank)}. {lifetimeXp} doubloons.
        </p>
        <button
          className="btn btn-gold mt-5"
          type="button"
          onClick={() => {
            window.localStorage.setItem(`guild.seenRank.${userId}`, rank.slug);
            setOpen(false);
          }}
        >
          Onwards!
        </button>
      </div>
    </div>
  );
}
