import Link from "next/link";
import { History } from "lucide-react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeader } from "@/components/app-shell/dashboard-header";
import { Sidebar } from "@/components/app-shell/sidebar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getActionBadgeClass(action: string) {
  if (action === "CREATE") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (action === "UPDATE") {
    return "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300";
  }

  if (action === "DELETE") {
    return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300";
  }

  return "border-border bg-muted text-foreground";
}

export default async function LogsPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (currentUser.role !== "ADMIN" && currentUser.role !== "SUPERADMIN") {
    redirect("/dashboard");
  }

  const logs = await prisma.auditLog.findMany({
    orderBy: {
      createdAt: "desc",
    },
    take: 100,
  });

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="flex min-h-screen">
        <Sidebar user={currentUser} />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader
            title="Dashboard"
            subtitle="Contract and SPK progress overview"
            user={currentUser}
          />

          <main className="flex-1 p-4 md:p-6">
            <div className="mx-auto w-full max-w-7xl">
              <div className="space-y-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border bg-background">
                      <History className="h-5 w-5" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold tracking-tight">
                        Activity Logs
                      </h1>
                      <p className="text-sm text-muted-foreground">
                        Recent admin changes to departments, contracts, SPK,
                        and SPK updates.
                      </p>
                    </div>
                  </div>
                </div>

                <Card className="border-border/70 shadow-sm">
                  <CardHeader className="border-b">
                    <CardTitle>Latest Changes</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {logs.length === 0 ? (
                      <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                        No activity logs yet. New database changes will appear
                        here.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse text-sm">
                          <thead className="bg-muted/50">
                            <tr>
                              <th className="border-b px-4 py-3 text-left font-semibold">
                                Time
                              </th>
                              <th className="border-b px-4 py-3 text-left font-semibold">
                                User
                              </th>
                              <th className="border-b px-4 py-3 text-left font-semibold">
                                Action
                              </th>
                              <th className="border-b px-4 py-3 text-left font-semibold">
                                Item
                              </th>
                              <th className="border-b px-4 py-3 text-left font-semibold">
                                Detail
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {logs.map((log) => (
                              <tr key={log.id} className="hover:bg-muted/30">
                                <td className="whitespace-nowrap border-b px-4 py-4 text-muted-foreground">
                                  {formatDateTime(log.createdAt)}
                                </td>
                                <td className="border-b px-4 py-4">
                                  <div className="font-medium">
                                    {log.actorName ??
                                      log.actorEmail ??
                                      "Unknown user"}
                                  </div>
                                  {log.actorRole && (
                                    <div className="mt-1 text-xs text-muted-foreground">
                                      {log.actorRole}
                                    </div>
                                  )}
                                </td>
                                <td className="border-b px-4 py-4">
                                  <Badge
                                    variant="outline"
                                    className={getActionBadgeClass(log.action)}
                                  >
                                    {log.action}
                                  </Badge>
                                </td>
                                <td className="border-b px-4 py-4">
                                  <div className="font-medium">
                                    {log.entityLabel}
                                  </div>
                                  <div className="mt-1 text-xs text-muted-foreground">
                                    {log.entityType}
                                  </div>
                                </td>
                                <td className="min-w-[320px] border-b px-4 py-4">
                                  <div>{log.description}</div>
                                  {log.href && (
                                    <Link
                                      href={log.href}
                                      className="mt-2 inline-flex text-xs font-medium text-primary hover:underline"
                                    >
                                      Open related page
                                    </Link>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
