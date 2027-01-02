import { RankCrest } from "@/components/pirate/RankCrest";

export function RankBadge({
  lifetimeXp,
  size = "md",
}: {
  lifetimeXp: number;
  size?: "sm" | "md" | "lg";
}) {
  const px = size === "lg" ? 88 : size === "sm" ? 48 : 68;
  return <RankCrest lifetimeXp={lifetimeXp} size={px} showLegacy={size !== "sm"} />;
}
