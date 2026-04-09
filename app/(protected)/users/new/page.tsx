import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/role";
import CreateUserForm from "./create-user-form";

export default async function NewUserPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!isSuperAdmin(currentUser.role)) {
    redirect("/dashboard");
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Create New User</h1>
          <p className="mt-1 text-sm text-gray-500">
            Only Super Admin can create new users.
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
        <CreateUserForm />
      </div>
    </div>
  );
}
