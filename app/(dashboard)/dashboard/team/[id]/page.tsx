import { notFound } from "next/navigation";
import { getTeamMember, saveTeamMember, deleteTeamMember } from "@/lib/actions/team";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditTeamMemberPage({ params }: Props) {
  const { id } = await params;
  const isNew = id === "new";
  const member = isNew ? null : await getTeamMember(Number(id));
  if (!isNew && !member) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-ieee-navy">{isNew ? "Add Team Member" : "Edit Team Member"}</h1>

      <form action={saveTeamMember} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        {!isNew && <input type="hidden" name="id" value={member!.id} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <Input name="name" defaultValue={member?.name ?? ""} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Role</label>
            <Input name="role" defaultValue={member?.role ?? ""} required />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Bio</label>
          <Textarea name="bio" defaultValue={member?.bio ?? ""} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input name="email" type="email" defaultValue={member?.email ?? ""} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Photo URL</label>
            <Input name="photo" defaultValue={member?.photo ?? ""} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Academic Year</label>
            <Input name="academicYear" defaultValue={member?.academicYear ?? "2025-2026"} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Display Order</label>
            <Input name="displayOrder" type="number" defaultValue={member?.displayOrder ?? 0} />
          </div>
          <div className="flex items-end gap-2 pb-2">
            <input type="checkbox" name="isActive" value="true" defaultChecked={member?.isActive ?? true} id="isActive" />
            <label htmlFor="isActive" className="text-sm">Active</label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input name="linkedin" placeholder="LinkedIn URL" defaultValue={member?.linkedin ?? ""} />
          <Input name="github" placeholder="GitHub URL" defaultValue={member?.github ?? ""} />
          <Input name="twitter" placeholder="Twitter URL" defaultValue={member?.twitter ?? ""} />
        </div>

        <Button type="submit">Save</Button>
      </form>

      {!isNew && (
        <form
          action={async () => {
            "use server";
            await deleteTeamMember(member!.id);
          }}
        >
          <Button type="submit" variant="danger">Delete</Button>
        </form>
      )}
    </div>
  );
}
