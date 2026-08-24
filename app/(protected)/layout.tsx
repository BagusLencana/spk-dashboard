import { getCurrentUser } from "@/lib/auth";
import { DashboardHeader } from "@/components/app-shell/dashboard-header";
import { Sidebar } from "@/components/app-shell/sidebar";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="flex min-h-screen">
        <Sidebar user={user} />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader
            title="Dashboard"
            subtitle="Public overview of Contract and SPK progress"
            user={user}
          />

          <main className="flex-1 p-4 md:p-6">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
