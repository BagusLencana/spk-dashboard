"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getDatabaseErrorMessage } from "@/lib/database-error";
import { getCurrentUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit-log";

type ContractActionState = {
  success: boolean;
  message: string;
};

export async function createContractAction(
  _prevState: ContractActionState,
  formData: FormData,
): Promise<ContractActionState> {
  try {
    const currentUser = await getCurrentUser();

    const departmentId = String(formData.get("departmentId") ?? "").trim();
    const departmentSlug = String(formData.get("departmentSlug") ?? "").trim();
    const contractNo = String(formData.get("contractNo") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const vendorNameRaw = String(formData.get("vendorName") ?? "").trim();
    const descriptionRaw = String(formData.get("description") ?? "").trim();
    const startDateRaw = String(formData.get("startDate") ?? "").trim();
    const endDateRaw = String(formData.get("endDate") ?? "").trim();
    const completionDateRaw = String(
      formData.get("completionDate") ?? "",
    ).trim();
    const contractValueRaw = String(formData.get("contractValue") ?? "").trim();

    if (!departmentId) {
      return { success: false, message: "Department ID is required." };
    }

    if (!departmentSlug) {
      return { success: false, message: "Department slug is required." };
    }

    if (!contractNo) {
      return { success: false, message: "Contract number is required." };
    }

    if (!title) {
      return { success: false, message: "Contract title is required." };
    }

    const startDate = startDateRaw ? new Date(startDateRaw) : null;
    const endDate = endDateRaw ? new Date(endDateRaw) : null;
    const completionDate = completionDateRaw
      ? new Date(completionDateRaw)
      : null;

    if (startDate && Number.isNaN(startDate.getTime())) {
      return { success: false, message: "Start date is invalid." };
    }

    if (endDate && Number.isNaN(endDate.getTime())) {
      return { success: false, message: "End date is invalid." };
    }

    if (startDate && endDate && startDate > endDate) {
      return {
        success: false,
        message: "End date must be the same as or later than start date.",
      };
    }

    if (completionDate && Number.isNaN(completionDate.getTime())) {
      return { success: false, message: "Completion date is invalid." };
    }

    let contractValue: number | null = null;

    if (contractValueRaw) {
      const normalizedValue = contractValueRaw.replace(/[^\d.-]/g, "");
      const parsedValue = Number(normalizedValue);

      if (Number.isNaN(parsedValue)) {
        return { success: false, message: "Contract value is invalid." };
      }

      contractValue = parsedValue;
    }

    const contract = await prisma.contract.create({
      data: {
        departmentId,
        contractNo,
        title,
        vendorName: vendorNameRaw || null,
        description: descriptionRaw || null,
        startDate,
        endDate,
        completionDate,
        contractValue,
        createdById: currentUser?.id ?? null,
        createdByName: currentUser?.name ?? currentUser?.email ?? null,
        updatedById: currentUser?.id ?? null,
        updatedByName: currentUser?.name ?? currentUser?.email ?? null,
      },
    });

    await logAuditEvent({
      action: "CREATE",
      entityType: "Contract",
      entityId: contract.id,
      entityLabel: contract.contractNo,
      description: `${currentUser?.name ?? currentUser?.email ?? "Unknown user"} added contract ${contract.contractNo}`,
      href: `/database/${departmentSlug}/${contract.id}`,
      actor: currentUser,
    });

    revalidatePath("/database");
    revalidatePath(`/database/${departmentSlug}`);
    revalidatePath("/logs");

    return {
      success: true,
      message: "Contract created successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getDatabaseErrorMessage(error),
    };
  }
}

export async function updateContractAction(
  _prevState: ContractActionState,
  formData: FormData,
): Promise<ContractActionState> {
  try {
    const currentUser = await getCurrentUser();

    const contractId = String(formData.get("contractId") ?? "").trim();
    const departmentSlug = String(formData.get("departmentSlug") ?? "").trim();
    const contractNo = String(formData.get("contractNo") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const vendorNameRaw = String(formData.get("vendorName") ?? "").trim();
    const descriptionRaw = String(formData.get("description") ?? "").trim();
    const startDateRaw = String(formData.get("startDate") ?? "").trim();
    const endDateRaw = String(formData.get("endDate") ?? "").trim();
    const completionDateRaw = String(
      formData.get("completionDate") ?? "",
    ).trim();
    const completionDate = completionDateRaw
      ? new Date(completionDateRaw)
      : null;
    const contractValueRaw = String(formData.get("contractValue") ?? "").trim();

    if (completionDate && Number.isNaN(completionDate.getTime())) {
      return { success: false, message: "Completion date is invalid." };
    }
    if (!contractId) {
      return { success: false, message: "Contract ID is required." };
    }

    if (!departmentSlug) {
      return { success: false, message: "Department slug is required." };
    }

    if (!contractNo) {
      return { success: false, message: "Contract number is required." };
    }

    if (!title) {
      return { success: false, message: "Contract title is required." };
    }

    const startDate = startDateRaw ? new Date(startDateRaw) : null;
    const endDate = endDateRaw ? new Date(endDateRaw) : null;

    if (startDate && Number.isNaN(startDate.getTime())) {
      return { success: false, message: "Start date is invalid." };
    }

    if (endDate && Number.isNaN(endDate.getTime())) {
      return { success: false, message: "End date is invalid." };
    }

    if (startDate && endDate && startDate > endDate) {
      return {
        success: false,
        message: "End date must be the same as or later than start date.",
      };
    }

    let contractValue: number | null = null;

    if (contractValueRaw) {
      const normalizedValue = contractValueRaw.replace(/[^\d.-]/g, "");
      const parsedValue = Number(normalizedValue);

      if (Number.isNaN(parsedValue)) {
        return { success: false, message: "Contract value is invalid." };
      }

      contractValue = parsedValue;
    }

    const contract = await prisma.contract.update({
      where: { id: contractId },
      data: {
        contractNo,
        title,
        vendorName: vendorNameRaw || null,
        description: descriptionRaw || null,
        startDate,
        endDate,
        completionDate,
        contractValue,
        updatedById: currentUser?.id ?? null,
        updatedByName: currentUser?.name ?? currentUser?.email ?? null,
      },
    });

    await logAuditEvent({
      action: "UPDATE",
      entityType: "Contract",
      entityId: contract.id,
      entityLabel: contract.contractNo,
      description: `${currentUser?.name ?? currentUser?.email ?? "Unknown user"} edited contract ${contract.contractNo}`,
      href: `/database/${departmentSlug}/${contract.id}`,
      actor: currentUser,
    });

    revalidatePath("/database");
    revalidatePath(`/database/${departmentSlug}`);
    revalidatePath("/logs");

    return {
      success: true,
      message: "Contract updated successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getDatabaseErrorMessage(error),
    };
  }
}

export async function deleteContractAction(
  _prevState: ContractActionState,
  formData: FormData,
): Promise<ContractActionState> {
  try {
    const currentUser = await getCurrentUser();
    const contractId = String(formData.get("contractId") ?? "").trim();
    const departmentSlug = String(formData.get("departmentSlug") ?? "").trim();

    if (!contractId) {
      return { success: false, message: "Contract ID is required." };
    }

    if (!departmentSlug) {
      return { success: false, message: "Department slug is required." };
    }

    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: {
        _count: {
          select: {
            spks: true,
          },
        },
      },
    });

    if (!contract) {
      return { success: false, message: "Contract not found." };
    }

    if (contract._count.spks > 0) {
      return {
        success: false,
        message: "This contract already contains SPK and cannot be deleted.",
      };
    }

    await prisma.contract.delete({
      where: { id: contractId },
    });

    await logAuditEvent({
      action: "DELETE",
      entityType: "Contract",
      entityId: contract.id,
      entityLabel: contract.contractNo,
      description: `${currentUser?.name ?? currentUser?.email ?? "Unknown user"} deleted contract ${contract.contractNo}`,
      href: null,
      actor: currentUser,
    });

    revalidatePath("/database");
    revalidatePath(`/database/${departmentSlug}`);
    revalidatePath("/logs");

    return {
      success: true,
      message: "Contract deleted successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getDatabaseErrorMessage(error),
    };
  }
}
