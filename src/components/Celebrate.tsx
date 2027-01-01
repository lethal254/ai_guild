"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

export function Celebrate({
  show,
  label,
}: {
  show: boolean;
  label?: string;
}) {
  useEffect(() => {
    if (!show) return;
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.7 },
      colors: ["#e4b44c", "#3dba9a", "#f4efe4"],
    });
  }, [show]);

  if (!show) return null;
  return (
    <div className="card mb-6 border-gold/50 px-4 py-3 text-gold-2">
      {label ?? "Nice work. The guild noticed."}
    </div>
  );
}
