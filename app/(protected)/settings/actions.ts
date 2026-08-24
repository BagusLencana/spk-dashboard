"use server";

import bcrypt from "bcryptjs";

import { logAuditEvent } from "@/lib/audit-log";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ChangePasswordFormState = {
  success: boolean;
  message: string | null;
  error: string | null;
};

export async function changePassword(
  _prevState: ChangePasswordFormState,
  formData: FormData,
): Promise<ChangePasswordFormState> {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return {
      success: false,
      message: null,
      error: "You must login first.",
    };
  }

  if (currentUser.role !== "ADMIN" && currentUser.role !== "SUPERADMIN") {
    return {
      success: false,
      message: null,
      error: "You do not have permission to change this password.",
    };
  }

  const currentPassword = formData.get("currentPassword")?.toString() || "";
  const newPassword = formData.get("newPassword")?.toString() || "";
  const confirmPassword = formData.get("confirmPassword")?.toString() || "";

  if (!currentPassword || !newPassword || !confirmPassword) {
    return {
      success: false,
      message: null,
      error: "All password fields are required.",
    };
  }

  if (newPassword.length < 8) {
    return {
      success: false,
      message: null,
      error: "New password must be at least 8 characters.",
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      success: false,
      message: null,
      error: "New password and confirmation do not match.",
    };
  }

  if (newPassword === currentPassword) {
    return {
      success: false,
      message: null,
      error: "New password must be different from the current password.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: currentUser.id },
    select: {
      id: true,
      email: true,
      password: true,
    },
  });

  if (!user) {
    return {
      success: false,
      message: null,
      error: "User account was not found.",
    };
  }

  const isCurrentPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password,
  );

  if (!isCurrentPasswordValid) {
    return {
      success: false,
      message: null,
      error: "Current password is incorrect.",
    };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
    },
  });

  await logAuditEvent({
    action: "UPDATE",
    entityType: "User",
    entityId: user.id,
    entityLabel: currentUser.name ?? user.email,
    description: `${currentUser.name ?? user.email} changed their password.`,
    href: "/settings",
    actor: currentUser,
  });

  return {
    success: true,
    message: "Password updated successfully.",
    error: null,
  };
}
