import { auth } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";
import { DashboardShell } from "@/components/layouts/dashboard-layout";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    redirect("/");
  }

  return <DashboardShell>{children}</DashboardShell>;
}
