import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { UserProvider } from "@/components/dashboard/user-context";
import { DashboardShell } from "@/components/dashboard/shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <UserProvider initial={{ ...user, createdAt: user.createdAt.toISOString() }}>
      <DashboardShell>{children}</DashboardShell>
    </UserProvider>
  );
}
