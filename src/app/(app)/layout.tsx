import { redirect } from "next/navigation";
import { Nav } from "@/components/Nav";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { GAME } from "@/config/game";
import { currentSeason } from "@/lib/guild/seasons";
import { reconcileMemberProgress } from "@/lib/guild/progress";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  await reconcileMemberProgress(user.id);
  const season = await currentSeason();
  const [streak, freezes] = await Promise.all([
    prisma.streakState.findUnique({ where: { userId: user.id } }),
    prisma.streakFreezeUse.count({ where: { userId: user.id, seasonId: season.id } }),
  ]);

  return (
    <>
      <Nav
        user={user}
        doubloons={user.lifetimeXp}
        voyageWeeks={streak?.currentStreak ?? 0}
        anchors={Math.max(0, GAME.streakFreezesPerSeason - freezes)}
      />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</div>
      <div className="rope-divider mx-auto mb-6 w-[min(72rem,calc(100%-2rem))]" aria-hidden="true" />
    </>
  );
}
