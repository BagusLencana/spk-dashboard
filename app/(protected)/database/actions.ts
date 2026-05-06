"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { FieldArea } from "@prisma/client";

type ActionResult = {
  error?: string;
  success?: string;
};

async function requireAdmin(): Promise<ActionResult | null> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      error: "Unauthorized. Please login first.",
    };
  }

  if (user.role !== "ADMIN" && user.role !== "SUPERADMIN") {
    return {
      error: "Forbidden. You do not have permission.",
    };
  }

  return null;
}

function normalizeDepartmentName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function slugifyDepartment(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
function getFieldArea(value: FormDataEntryValue | null): FieldArea {
  const fieldArea = String(value ?? "OSF_ZONA_7");

  if (fieldArea in FieldArea) {
    return fieldArea as FieldArea;
  }

  return FieldArea.OSF_ZONA_7;
}

export async function createDepartment(
  formData: FormData,
): Promise<ActionResult> {
  const authError = await requireAdmin();
  if (authError) return authError;

  const name = String(formData.get("name") ?? "").trim();
  const fieldArea = getFieldArea(formData.get("fieldArea"));

  if (!name) {
    return {
      error: "Department name is required.",
    };
  }

  const normalized = normalizeDepartmentName(name);
  const slug = slugifyDepartment(name);

  const existing = await prisma.department.findFirst({
    where: {
      OR: [{ normalized }, { slug }],
    },
  });

  if (existing) {
    return {
      error: "Department already exists.",
    };
  }

  await prisma.department.create({
    data: {
      name,
      normalized,
      slug,
      fieldArea,
    },
  });

  revalidatePath("/database");

  return {
    success: "Department created successfully.",
  };
}

export async function updateDepartment(
  formData: FormData,
): Promise<ActionResult> {
  const authError = await requireAdmin();
  if (authError) return authError;

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const fieldArea = getFieldArea(formData.get("fieldArea"));

  if (!id) {
    return {
      error: "Department id is required.",
    };
  }

  if (!name) {
    return {
      error: "Department name is required.",
    };
  }

  const department = await prisma.department.findUnique({
    where: { id },
  });

  if (!department) {
    return {
      error: "Department not found.",
    };
  }

  const normalized = normalizeDepartmentName(name);
  const slug = slugifyDepartment(name);

  const existing = await prisma.department.findFirst({
    where: {
      id: {
        not: id,
      },
      OR: [{ normalized }, { slug }],
    },
  });

  if (existing) {
    return {
      error: "Another department with this name already exists.",
    };
  }

  await prisma.department.update({
    where: { id },
    data: {
      name,
      normalized,
      slug,
      fieldArea,
    },
  });

  revalidatePath("/database");
  revalidatePath(`/database/${department.slug}`);
  revalidatePath(`/database/${slug}`);

  return {
    success: "Department updated successfully.",
  };
}

export async function deleteDepartment(
  formData: FormData,
): Promise<ActionResult> {
  const authError = await requireAdmin();
  if (authError) return authError;

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    return {
      error: "Department id is required.",
    };
  }

  const department = await prisma.department.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          contracts: true,
          spks: true,
        },
      },
    },
  });

  if (!department) {
    return {
      error: "Department not found.",
    };
  }

  if (department._count.contracts > 0 || department._count.spks > 0) {
    return {
      error: "Department is being used and cannot be deleted.",
    };
  }

  await prisma.department.delete({
    where: { id },
  });

  revalidatePath("/database");

  return {
    success: "Department deleted successfully.",
  };
}
