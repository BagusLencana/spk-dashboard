import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/role";
import { updateUser } from "./actions";

type EditUserPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditUserPage({ params }: EditUserPageProps) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!isSuperAdmin(currentUser.role)) {
    redirect("/dashboard");
  }

  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    notFound();
  }

  const updateUserWithId = updateUser.bind(null, user.id);

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Edit User</h1>
          <p className="mt-1 text-sm text-gray-500">
            Update user information and role.
          </p>
        </div>

        <Link
          href="/users"
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Back
        </Link>
      </div>

      <div className="max-w-2xl rounded-xl border bg-white p-6 shadow-sm">
        <form action={updateUserWithId} className="space-y-5">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              defaultValue={user.name ?? ""}
              placeholder="Enter full name"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              defaultValue={user.email}
              placeholder="Enter email"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium"
            >
              New Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Leave empty if you do not want to change it"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
            />
            <p className="mt-1 text-xs text-gray-500">
              Leave blank to keep the current password.
            </p>
          </div>

          <div>
            <label htmlFor="role" className="mb-2 block text-sm font-medium">
              Role
            </label>
            <select
              id="role"
              name="role"
              defaultValue={user.role}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPERADMIN">SUPERADMIN</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Save Changes
            </button>

            <Link
              href="/users"
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
