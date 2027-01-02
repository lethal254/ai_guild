import { requireUser } from "@/lib/auth/session";
import { updateProfile } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { SoundSettings } from "@/components/sound/SoundSettings";
import { prisma } from "@/lib/db";

export default async function SettingsPage() {
  const session = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.id } });

  return (
    <div className="max-w-xl">
      <section className="parchment p-6">
        <h1 className="font-display text-3xl text-ink-900">Ship&apos;s settings</h1>
        <ActionForm action={updateProfile} className="mt-6 space-y-4" successSound="click">
          <label className="block text-sm text-ink-900">
            Name
            <input className="field mt-1" name="name" defaultValue={user.name} required />
          </label>
          <label className="block text-sm text-ink-900">
            Title
            <input className="field mt-1" name="title" defaultValue={user.title ?? ""} />
          </label>
          <label className="block text-sm text-ink-900">
            Bio
            <textarea className="field mt-1 min-h-24" name="bio" defaultValue={user.bio ?? ""} />
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-900">
            <input type="checkbox" name="showOnLeaderboard" defaultChecked={user.showOnLeaderboard} />
            Show me on the bounty board
          </label>
          <button className="btn btn-gold" type="submit">
            Save crew card
          </button>
        </ActionForm>
      </section>
      <SoundSettings />
    </div>
  );
}
