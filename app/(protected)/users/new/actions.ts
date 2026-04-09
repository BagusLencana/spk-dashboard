"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/role";

export type CreateUserFormState = {
  success: boolean;
  error: string | null;
};

export async function createUser(
  _prevState: CreateUserFormState,
  formData: FormData,
): Promise<CreateUserFormState> {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return {
      success: false,
      error: "You must login first.",
    };
  }

  if (!isSuperAdmin(currentUser.role)) {
    return {
      success: false,
      error: "You do not have permission to create users.",
    };
  }

  const name = formData.get("name")?.toString().trim() || "";
  const email = formData.get("email")?.toString().trim().toLowerCase() || "";
  const password = formData.get("password")?.toString() || "";
  const role = formData.get("role")?.toString() || "USER";

  if (!email) {
    return {
      success: false,
      error: "Email is required.",
    };
  }

  if (!password) {
    return {
      success: false,
      error: "Password is required.",
    };
  }

  if (password.length < 8) {
    return {
      success: false,
      error: "Password must be at least 8 characters.",
    };
  }

  if (!["USER", "ADMIN", "SUPERADMIN"].includes(role)) {
    return {
      success: false,
      error: "Invalid role selected.",
    };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return {
      success: false,
      error: "Email already exists.",
    };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: role as UserRole,
    },
  });

  redirect("/users");
}
