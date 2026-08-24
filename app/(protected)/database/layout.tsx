import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

export default async function DatabaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN" && user.role !== "SUPERADMIN") {
    redirect("/dashboard");
  }

  return children;
}
