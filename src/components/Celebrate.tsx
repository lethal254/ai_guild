"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import { useSound } from "@/components/sound/SoundProvider";
import { prefersReducedMotion } from "@/lib/sound/prefs";

export function cannonConfetti() {
  if (prefersReducedMotion()) return;
  const colors = ["#E0A93B", "#1F9E8F", "#E8745B", "#F6EBD3"];
  confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors });
  confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors });
}

export function Celebrate({
  show,
  label,
}: {
  show: boolean;
  label?: string;
}) {
  const { play } = useSound();

  useEffect(() => {
    if (!show) return;
    cannonConfetti();
    play("bell");
    play("coin");
  }, [show, play]);

  if (!show) return null;
  return (
    <div className="parchment mb-6 px-4 py-3" role="status" aria-live="polite">
      {label ?? "Deed sealed. The crew noticed."}
    </div>
  );
}
