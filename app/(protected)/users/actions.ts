"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/role";

export async function deleteUser(formData: FormData) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    throw new Error("Unauthorized");
  }

  if (!isSuperAdmin(currentUser.role)) {
    throw new Error("Forbidden");
  }

  const userId = formData.get("userId")?.toString();

  if (!userId) {
    throw new Error("User ID is required");
  }

  if (userId === currentUser.id) {
    throw new Error("You cannot delete your own account");
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
    },
  });

  if (!targetUser) {
    throw new Error("User not found");
  }

  if (targetUser.role === "SUPERADMIN") {
    const superAdminCount = await prisma.user.count({
      where: { role: "SUPERADMIN" },
    });

    if (superAdminCount <= 1) {
      throw new Error("You cannot delete the last super admin");
    }
  }

  await prisma.user.delete({
    where: { id: userId },
  });

  redirect("/users");
}
