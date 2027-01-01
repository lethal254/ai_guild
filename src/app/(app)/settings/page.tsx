import { requireUser } from "@/lib/auth/session";
import { updateProfile } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { prisma } from "@/lib/db";

export default async function SettingsPage() {
  const session = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.id } });

  return (
    <section className="card max-w-xl p-6">
      <h1 className="font-display text-3xl">Profile settings</h1>
      <ActionForm action={updateProfile} className="mt-6 space-y-4">
        <label className="block text-sm">
          Name
          <input className="field mt-1" name="name" defaultValue={user.name} required />
        </label>
        <label className="block text-sm">
          Title
          <input className="field mt-1" name="title" defaultValue={user.title ?? ""} />
        </label>
        <label className="block text-sm">
          Bio
          <textarea className="field mt-1 min-h-24" name="bio" defaultValue={user.bio ?? ""} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="showOnLeaderboard" defaultChecked={user.showOnLeaderboard} />
          Show me on leaderboards
        </label>
        <button className="btn btn-gold" type="submit">
          Save profile
        </button>
      </ActionForm>
    </section>
  );
}
