import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/actions/profile";
import { ProfileForm } from "./profile-form";
import { PasswordForm } from "./password-form";
import { ui } from "@/lib/design";

export const dynamic = "force-dynamic";

const ROLE_LABELS: Record<string, string> = {
  member: "Member",
  officer: "Officer",
  admin: "Admin",
};

function formatDate(value: Date): string {
  return value.toLocaleDateString("en-US", {
    timeZone: "Asia/Kathmandu",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function ProfilePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight text-site-ink [text-wrap:balance]">
        Your profile
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="inline-flex min-h-8 items-center rounded-full border border-brand-200 bg-brand-50 px-3 text-sm font-semibold text-ieee-blue">
          {ROLE_LABELS[profile.role] ?? profile.role}
        </span>
        <p className="min-w-0 break-all text-base text-site-muted">{profile.email}</p>
        <p className="text-sm text-site-muted">
          Member since{" "}
          <span className={ui.tabular}>{formatDate(profile.createdAt)}</span>
        </p>
      </div>
      <p className="mt-4 max-w-2xl text-base text-site-muted">
        Your portal profile is separate from your IEEE membership account. Keep it current so the
        branch can reach the right people for events and roles.
      </p>

      <div className="mt-8 space-y-6">
        <ProfileForm
          initial={{
            name: profile.name ?? "",
            bio: profile.bio ?? "",
            batch: profile.batch ?? "",
            branch: profile.branch ?? "",
            image: profile.image ?? "",
          }}
        />
        <PasswordForm />
      </div>
    </div>
  );
}
