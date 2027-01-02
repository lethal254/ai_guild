"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const HeroShipCanvas = dynamic(
  () => import("@/components/three/HeroShipCanvas").then((mod) => mod.HeroShipCanvas),
  { ssr: false },
);

export function HeroShip({ tall = false }: { tall?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-[1.2rem] border border-gold/40 ${tall ? "h-[320px] md:h-[420px]" : "h-[220px] md:h-[320px]"}`}>
      <Image
        src="/assets/pirate/hero-sea-ship-golden-hour.webp"
        alt=""
        fill
        priority
        className="object-cover object-right"
      />
      <HeroShipCanvas />
      <div className="absolute inset-0 bg-gradient-to-r from-sea-950/80 via-sea-950/35 to-transparent" />
    </div>
  );
}
