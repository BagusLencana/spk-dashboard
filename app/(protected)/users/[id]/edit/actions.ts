"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/role";

export async function updateUser(userId: string, formData: FormData) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    throw new Error("Unauthorized");
  }

  if (!isSuperAdmin(currentUser.role)) {
    throw new Error("Forbidden");
  }

  const name = formData.get("name")?.toString().trim() || "";
  const email = formData.get("email")?.toString().trim().toLowerCase() || "";
  const password = formData.get("password")?.toString() || "";
  const role = formData.get("role")?.toString() || "USER";

  if (!email) {
    throw new Error("Email is required");
  }

  if (!["USER", "ADMIN", "SUPERADMIN"].includes(role)) {
    throw new Error("Invalid role");
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      email,
      NOT: {
        id: userId,
      },
    },
  });

  if (existingUser) {
    throw new Error("Email already exists");
  }

  const data: {
    name: string;
    email: string;
    role: UserRole;
    password?: string;
  } = {
    name,
    email,
    role: role as UserRole,
  };

  if (password) {
    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }

    data.password = await bcrypt.hash(password, 10);
  }

  await prisma.user.update({
    where: { id: userId },
    data,
  });

  redirect("/users");
}
