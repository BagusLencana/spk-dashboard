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
    <div className="w-full rounded-2xl border bg-card p-6 text-card-foreground shadow-sm">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Login</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to your account.
        </p>
      </div>

      <LoginForm />

      <div className="mt-4 text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">
          Back to home
        </Link>
      </div>
    </div>
  );
}
