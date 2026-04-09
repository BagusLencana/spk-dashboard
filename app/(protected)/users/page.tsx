import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/role";
import { deleteUser } from "./actions";
import DeleteUserButton from "@/components/users/delete-user-button";

function getRoleBadgeClass(role: string) {
  switch (role) {
    case "SUPERADMIN":
      return "border-primary/30 bg-primary/15 text-primary";
    case "ADMIN":
      return "border-blue-500/30 bg-blue-500/15 text-blue-400 dark:text-blue-300";
    default:
      return "border-border bg-muted text-foreground";
  }
}

export default async function UsersPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!isSuperAdmin(currentUser.role)) {
    redirect(
      "/dashboard?error=You do not have permission to access Users page",
    );
  }

  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Users Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Only Super Admin can manage users.
          </p>
        </div>

        <Link
          href="/users/new"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          + Add User
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
        <table className="min-w-full border-collapse text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="border-b border-border px-4 py-3 text-left font-semibold text-foreground">
                No
              </th>
              <th className="border-b border-border px-4 py-3 text-left font-semibold text-foreground">
                Name
              </th>
              <th className="border-b border-border px-4 py-3 text-left font-semibold text-foreground">
                Email
              </th>
              <th className="border-b border-border px-4 py-3 text-left font-semibold text-foreground">
                Role
              </th>
              <th className="border-b border-border px-4 py-3 text-left font-semibold text-foreground">
                Created At
              </th>
              <th className="border-b border-border px-4 py-3 text-center font-semibold text-foreground">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-sm text-muted-foreground"
                >
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user, index) => (
                <tr
                  key={user.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="border-b border-border px-4 py-4">
                    {index + 1}
                  </td>

                  <td className="border-b border-border px-4 py-4 font-medium">
                    {user.name || "-"}
                  </td>

                  <td className="border-b border-border px-4 py-4">
                    {user.email}
                  </td>

                  <td className="border-b border-border px-4 py-4">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getRoleBadgeClass(user.role)}`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="border-b border-border px-4 py-4">
                    {new Date(user.createdAt).toLocaleDateString("id-ID")}
                  </td>

                  <td className="border-b border-border px-4 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/users/${user.id}/edit`}
                        className="rounded-md border border-border px-3 py-1.5 text-sm font-medium transition hover:bg-muted"
                      >
                        Edit
                      </Link>

                      <DeleteUserButton
                        userId={user.id}
                        userName={user.name || user.email}
                        action={deleteUser}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
