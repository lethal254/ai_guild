"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const SeasonGlobeCanvas = dynamic(
  () => import("@/components/three/SeasonGlobeCanvas").then((mod) => mod.SeasonGlobeCanvas),
  { ssr: false },
);

export function SeasonGlobe() {
  return (
    <div className="relative grid h-[140px] w-[140px] place-items-center">
      <Image
        src="/assets/pirate/treasure-map-background.webp"
        alt=""
        width={140}
        height={140}
        className="absolute inset-0 h-full w-full rounded-full object-cover opacity-80"
      />
      <SeasonGlobeCanvas />
    </div>
  );
}
