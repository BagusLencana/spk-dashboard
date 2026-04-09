"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { SPKStatus } from "@prisma/client";

type ActionState = {
  success: boolean;
  message: string;
};

function parseDate(value: FormDataEntryValue | null) {
  if (!value || typeof value !== "string" || !value.trim()) return null;
  return new Date(value);
}

function parseNumber(value: FormDataEntryValue | null) {
  if (!value || typeof value !== "string" || !value.trim()) return null;
  return Number(value);
}

export async function createSpkAction(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const noSpk = String(formData.get("noSpk") || "").trim();
    const judulSpk = String(formData.get("judulSpk") || "").trim();
    const departmentId = String(formData.get("departmentId") || "").trim();
    const contractId = String(formData.get("contractId") || "").trim();
    const departmentSlug = String(formData.get("departmentSlug") || "").trim();

    const mulai = parseDate(formData.get("mulai"));
    const selesaiTarget = parseDate(formData.get("selesaiTarget"));
    const selesaiActual = parseDate(formData.get("selesaiActual"));

    const nilaiSpk = parseNumber(formData.get("nilaiSpk"));
    const realisasiAktual = parseNumber(formData.get("realisasiAktual")) ?? 0;

    const purchaseRequest =
      String(formData.get("purchaseRequest") || "").trim() || null;
    const releaseOrder =
      String(formData.get("releaseOrder") || "").trim() || null;
    const serviceAcceptance =
      String(formData.get("serviceAcceptance") || "").trim() || null;

    const area = String(formData.get("area") || "").trim() || null;
    const statusSpkRaw = String(formData.get("statusSpk") || "").trim();
    const progressSpk = Number(formData.get("progressSpk") || 0);

    if (
      !noSpk ||
      !judulSpk ||
      !departmentId ||
      !contractId ||
      !departmentSlug
    ) {
      return {
        success: false,
        message: "Please complete the required fields.",
      };
    }

    if (!mulai) {
      return {
        success: false,
        message: "Tanggal mulai wajib diisi.",
      };
    }

    if (nilaiSpk === null || Number.isNaN(nilaiSpk)) {
      return {
        success: false,
        message: "Nilai SPK wajib diisi dengan angka yang valid.",
      };
    }

    const allowedStatuses = Object.values(SPKStatus);
    const statusSpk = allowedStatuses.includes(statusSpkRaw as SPKStatus)
      ? (statusSpkRaw as SPKStatus)
      : SPKStatus.IN_PROGRESS;

    await prisma.sPK.create({
      data: {
        noSpk,
        judulSpk,
        departmentId,
        contractId,
        mulai,
        selesaiTarget,
        selesaiActual,
        nilaiSpk,
        realisasiAktual,
        purchaseRequest,
        releaseOrder,
        serviceAcceptance,
        area,
        statusSpk,
        progressSpk: Number.isNaN(progressSpk) ? 0 : progressSpk,
      },
    });

    revalidatePath(`/database/${departmentSlug}/${contractId}`);

    return {
      success: true,
      message: "SPK created successfully.",
    };
  } catch (error) {
    console.error("createSpkAction error:", error);

    return {
      success: false,
      message: "Failed to create SPK.",
    };
  }
}

export async function updateSpkAction(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const spkId = String(formData.get("spkId") || "").trim();
    const noSpk = String(formData.get("noSpk") || "").trim();
    const judulSpk = String(formData.get("judulSpk") || "").trim();
    const departmentSlug = String(formData.get("departmentSlug") || "").trim();
    const contractId = String(formData.get("contractId") || "").trim();

    const mulai = parseDate(formData.get("mulai"));
    const selesaiTarget = parseDate(formData.get("selesaiTarget"));
    const selesaiActual = parseDate(formData.get("selesaiActual"));

    const nilaiSpk = parseNumber(formData.get("nilaiSpk"));
    const realisasiAktual = parseNumber(formData.get("realisasiAktual")) ?? 0;

    const purchaseRequest =
      String(formData.get("purchaseRequest") || "").trim() || null;
    const releaseOrder =
      String(formData.get("releaseOrder") || "").trim() || null;
    const serviceAcceptance =
      String(formData.get("serviceAcceptance") || "").trim() || null;

    const area = String(formData.get("area") || "").trim() || null;
    const statusSpkRaw = String(formData.get("statusSpk") || "").trim();
    const progressSpk = Number(formData.get("progressSpk") || 0);

    if (!spkId || !noSpk || !judulSpk || !departmentSlug || !contractId) {
      return {
        success: false,
        message: "Please complete the required fields.",
      };
    }

    if (!mulai) {
      return {
        success: false,
        message: "Tanggal mulai wajib diisi.",
      };
    }

    if (nilaiSpk === null || Number.isNaN(nilaiSpk)) {
      return {
        success: false,
        message: "Nilai SPK wajib diisi dengan angka yang valid.",
      };
    }

    const allowedStatuses = Object.values(SPKStatus);
    const statusSpk = allowedStatuses.includes(statusSpkRaw as SPKStatus)
      ? (statusSpkRaw as SPKStatus)
      : SPKStatus.IN_PROGRESS;

    await prisma.sPK.update({
      where: { id: spkId },
      data: {
        noSpk,
        judulSpk,
        mulai,
        selesaiTarget,
        selesaiActual,
        nilaiSpk,
        realisasiAktual,
        purchaseRequest,
        releaseOrder,
        serviceAcceptance,
        area,
        statusSpk,
        progressSpk: Number.isNaN(progressSpk) ? 0 : progressSpk,
      },
    });

    revalidatePath(`/database/${departmentSlug}/${contractId}`);

    return {
      success: true,
      message: "SPK updated successfully.",
    };
  } catch (error) {
    console.error("updateSpkAction error:", error);

    return {
      success: false,
      message: "Failed to update SPK.",
    };
  }
}

export async function deleteSpkAction(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const spkId = String(formData.get("spkId") || "").trim();
    const departmentSlug = String(formData.get("departmentSlug") || "").trim();
    const contractId = String(formData.get("contractId") || "").trim();

    if (!spkId || !departmentSlug || !contractId) {
      return {
        success: false,
        message: "Invalid request.",
      };
    }

    await prisma.sPK.delete({
      where: { id: spkId },
    });

    revalidatePath(`/database/${departmentSlug}/${contractId}`);

    return {
      success: true,
      message: "SPK deleted successfully.",
    };
  } catch (error) {
    console.error("deleteSpkAction error:", error);

    return {
      success: false,
      message: "Failed to delete SPK.",
    };
  }
}
