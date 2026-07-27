"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit-log";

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

async function isArchivedContract(contractId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { lifecycle: true },
  });

  return contract?.lifecycle === "ARCHIVED";
}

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

  if (await isArchivedContract(contractId)) {
    return {
      success: false,
      error: "Archived contracts are read-only.",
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
    const spkUpdate = await prisma.sPKUpdate.create({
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
      include: {
        spk: {
          select: {
            noSpk: true,
          },
        },
      },
    });

    await logAuditEvent({
      action: "CREATE",
      entityType: "SPK Update",
      entityId: spkUpdate.id,
      entityLabel: spkUpdate.title,
      description: `${user.name ?? user.email} added SPK update "${spkUpdate.title}" for SPK ${spkUpdate.spk.noSpk}`,
      href: `/dashboard/${slug}/${contractId}/${spkId}`,
      actor: user,
    });

    revalidatePath(`/dashboard/${slug}/${contractId}/${spkId}`);
    revalidatePath("/logs");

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

  if (await isArchivedContract(contractId)) {
    return {
      success: false,
      error: "Archived contracts are read-only.",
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
    const spkUpdate = await prisma.sPKUpdate.update({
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
      include: {
        spk: {
          select: {
            noSpk: true,
          },
        },
      },
    });

    await logAuditEvent({
      action: "UPDATE",
      entityType: "SPK Update",
      entityId: spkUpdate.id,
      entityLabel: spkUpdate.title,
      description: `${user.name ?? user.email} edited SPK update "${spkUpdate.title}" for SPK ${spkUpdate.spk.noSpk}`,
      href: `/dashboard/${slug}/${contractId}/${spkId}`,
      actor: user,
    });

    revalidatePath(`/dashboard/${slug}/${contractId}/${spkId}`);
    revalidatePath("/logs");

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

  if (await isArchivedContract(contractId)) {
    return {
      success: false,
      error: "Archived contracts are read-only.",
    };
  }

  try {
    const spkUpdate = await prisma.sPKUpdate.findUnique({
      where: { id: updateId },
      include: {
        spk: {
          select: {
            noSpk: true,
          },
        },
      },
    });

    if (!spkUpdate) {
      return {
        success: false,
        error: "SPK update not found.",
      };
    }

    await prisma.sPKUpdate.delete({
      where: { id: updateId },
    });

    await logAuditEvent({
      action: "DELETE",
      entityType: "SPK Update",
      entityId: spkUpdate.id,
      entityLabel: spkUpdate.title,
      description: `${user.name ?? user.email} deleted SPK update "${spkUpdate.title}" for SPK ${spkUpdate.spk.noSpk}`,
      href: `/dashboard/${slug}/${contractId}/${spkId}`,
      actor: user,
    });

    revalidatePath(`/dashboard/${slug}/${contractId}/${spkId}`);
    revalidatePath("/logs");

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
