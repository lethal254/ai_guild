import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin, requireUser } from "@/lib/auth/session";
import { addMember } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";

export default async function AdminPage() {
  const user = await requireUser();
  if (!isAdmin(user.role)) redirect("/guild");
  const members = await prisma.user.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="wood-panel p-6">
        <h1 className="font-display text-3xl">Add a crewmate</h1>
        <p className="mt-2 text-muted">Rostered emails can request a magic link.</p>
        <ActionForm action={addMember} className="mt-4 space-y-3" successSound="click">
          <input className="field" name="name" placeholder="Name" required />
          <input className="field" name="email" type="email" placeholder="email" required />
          <select className="field" name="role" defaultValue="MEMBER">
            <option value="MEMBER">Member</option>
            <option value="HOST">Host</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button className="btn btn-gold" type="submit">
            Add to roster
          </button>
        </ActionForm>
      </section>
      <section className="wood-panel p-6">
        <h2 className="font-display text-2xl">Roster</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {members.map((member) => (
            <li key={member.id} className="rounded-xl bg-sea-950/40 px-3 py-2">
              {member.name} · {member.email} · {member.role.toLowerCase()}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
