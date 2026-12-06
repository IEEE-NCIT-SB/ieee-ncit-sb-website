import { redirect } from "next/navigation";
import { getCurrentProfile, updateProfile } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PasswordForm } from "./password-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold text-ieee-navy">Your Profile</h1>
      <p className="mb-8 text-sm text-site-muted">{profile.email}</p>

      <form action={updateProfile} className="space-y-4 rounded-2xl border border-site-line bg-white p-6 shadow-sm">
        <Input name="name" label="Name" defaultValue={profile.name} required />
        <Textarea name="bio" label="Bio" defaultValue={profile.bio ?? ""} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input name="batch" label="Batch" defaultValue={profile.batch ?? ""} placeholder="2022" />
          <Input name="branch" label="Branch" defaultValue={profile.branch ?? ""} placeholder="Computer Engineering" />
        </div>
        <Input name="image" label="Avatar URL" defaultValue={profile.image ?? ""} />
        <Button type="submit">Save Profile</Button>
      </form>

      <PasswordForm />
    </div>
  );
}
