import { UserCircle2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/actions/logout";
import Link from "next/link";

export default async function CurrentUserStatus() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        Login
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2">
        <UserCircle2 className="h-5 w-5 text-gray-600" />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{user.name || user.email}</p>
          <p className="text-xs text-gray-500">{user.role}</p>
        </div>
      </div>

      <form action={logout}>
        <button
          type="submit"
          className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50"
        >
          Logout
        </button>
      </form>
    </div>
  );
}
