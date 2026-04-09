import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "./login-form";

export default async function LoginPage() {
  const currentUser = await getCurrentUser();

  if (currentUser) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Login</h1>
          <p className="mt-1 text-sm text-gray-500">
            Sign in with one of your seeded accounts.
          </p>
        </div>

        <LoginForm />

        {process.env.NODE_ENV !== "production" && (
          <div className="mt-6 rounded-lg bg-gray-50 p-4 text-sm">
            <p className="mb-2 font-medium">Test accounts</p>
            <div className="space-y-1 text-gray-600">
              <p>superadmin@spk.com / 12345678</p>
              <p>admin1@spk.com / 12345678</p>
              <p>user1@spk.com / 12345678</p>
              <p>user2@spk.com / 12345678</p>
            </div>
          </div>
        )}

        <div className="mt-4 text-sm text-gray-500">
          <Link href="/" className="hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
