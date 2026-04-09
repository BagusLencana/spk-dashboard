"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type ActionState = {
  success: boolean;
  error: string | null;
};

const validCategories = [
  "GENERAL",
  "PROCUREMENT",
  "DOCUMENT",
  "VENDOR",
  "ENGINEERING",
  "CONSTRUCTION",
  "QAQC",
  "HSSE",
  "PAYMENT",
  "OTHER",
] as const;

const validStatuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;

const validPriorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export async function createSpkUpdateAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();

  if (!user || (user.role !== "ADMIN" && user.role !== "SUPERADMIN")) {
    return {
      success: false,
      error: "You do not have permission to add SPK updates.",
    };
  }

  const spkId = String(formData.get("spkId") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const contractId = String(formData.get("contractId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const descriptionRaw = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "GENERAL").trim();
  const status = String(formData.get("status") ?? "OPEN").trim();
  const priority = String(formData.get("priority") ?? "MEDIUM").trim();
  const dueDateRaw = String(formData.get("dueDate") ?? "").trim();

  if (!spkId || !slug || !contractId) {
    return {
      success: false,
      error: "Missing SPK reference.",
    };
  }

  if (!title) {
    return {
      success: false,
      error: "Title is required.",
    };
  }

  if (!validCategories.includes(category as (typeof validCategories)[number])) {
    return {
      success: false,
      error: "Invalid category.",
    };
  }

  if (!validStatuses.includes(status as (typeof validStatuses)[number])) {
    return {
      success: false,
      error: "Invalid status.",
    };
  }

  if (!validPriorities.includes(priority as (typeof validPriorities)[number])) {
    return {
      success: false,
      error: "Invalid priority.",
    };
  }

  let dueDate: Date | null = null;

  if (dueDateRaw) {
    const parsed = new Date(dueDateRaw);
    if (Number.isNaN(parsed.getTime())) {
      return {
        success: false,
        error: "Invalid due date.",
      };
    }
    dueDate = parsed;
  }

  try {
    await prisma.sPKUpdate.create({
      data: {
        spkId,
        title,
        description: descriptionRaw || null,
        category: category as
          | "GENERAL"
          | "PROCUREMENT"
          | "DOCUMENT"
          | "VENDOR"
          | "ENGINEERING"
          | "CONSTRUCTION"
          | "QAQC"
          | "HSSE"
          | "PAYMENT"
          | "OTHER",
        status: status as "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED",
        priority: priority as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
        dueDate,
        createdById: user.id,
        createdByName: user.name ?? user.email,
        updatedById: user.id,
        updatedByName: user.name ?? user.email,
      },
    });

    revalidatePath(`/dashboard/${slug}/${contractId}/${spkId}`);

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error("createSpkUpdateAction error:", error);

    return {
      success: false,
      error: "Failed to create SPK update.",
    };
  }
}

export async function updateSpkUpdateAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();

  if (!user || (user.role !== "ADMIN" && user.role !== "SUPERADMIN")) {
    return {
      success: false,
      error: "You do not have permission to edit SPK updates.",
    };
  }

  const updateId = String(formData.get("updateId") ?? "").trim();
  const spkId = String(formData.get("spkId") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const contractId = String(formData.get("contractId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const descriptionRaw = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "GENERAL").trim();
  const status = String(formData.get("status") ?? "OPEN").trim();
  const priority = String(formData.get("priority") ?? "MEDIUM").trim();
  const dueDateRaw = String(formData.get("dueDate") ?? "").trim();

  if (!updateId || !spkId || !slug || !contractId) {
    return {
      success: false,
      error: "Missing update reference.",
    };
  }

  if (!title) {
    return {
      success: false,
      error: "Title is required.",
    };
  }

  if (!validCategories.includes(category as (typeof validCategories)[number])) {
    return {
      success: false,
      error: "Invalid category.",
    };
  }

  if (!validStatuses.includes(status as (typeof validStatuses)[number])) {
    return {
      success: false,
      error: "Invalid status.",
    };
  }

  if (!validPriorities.includes(priority as (typeof validPriorities)[number])) {
    return {
      success: false,
      error: "Invalid priority.",
    };
  }

  let dueDate: Date | null = null;

  if (dueDateRaw) {
    const parsed = new Date(dueDateRaw);
    if (Number.isNaN(parsed.getTime())) {
      return {
        success: false,
        error: "Invalid due date.",
      };
    }
    dueDate = parsed;
  }

  try {
    await prisma.sPKUpdate.update({
      where: { id: updateId },
      data: {
        title,
        description: descriptionRaw || null,
        category: category as
          | "GENERAL"
          | "PROCUREMENT"
          | "DOCUMENT"
          | "VENDOR"
          | "ENGINEERING"
          | "CONSTRUCTION"
          | "QAQC"
          | "HSSE"
          | "PAYMENT"
          | "OTHER",
        status: status as "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED",
        priority: priority as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
        dueDate,
        updatedById: user.id,
        updatedByName: user.name ?? user.email,
      },
    });

    revalidatePath(`/dashboard/${slug}/${contractId}/${spkId}`);

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error("updateSpkUpdateAction error:", error);

    return {
      success: false,
      error: "Failed to update SPK update.",
    };
  }
}

export async function deleteSpkUpdateAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();

  if (!user || (user.role !== "ADMIN" && user.role !== "SUPERADMIN")) {
    return {
      success: false,
      error: "You do not have permission to delete SPK updates.",
    };
  }

  const updateId = String(formData.get("updateId") ?? "").trim();
  const spkId = String(formData.get("spkId") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const contractId = String(formData.get("contractId") ?? "").trim();

  if (!updateId || !spkId || !slug || !contractId) {
    return {
      success: false,
      error: "Missing update reference.",
    };
  }

  try {
    await prisma.sPKUpdate.delete({
      where: { id: updateId },
    });

    revalidatePath(`/dashboard/${slug}/${contractId}/${spkId}`);

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error("deleteSpkUpdateAction error:", error);

    return {
      success: false,
      error: "Failed to delete SPK update.",
    };
  }
}
