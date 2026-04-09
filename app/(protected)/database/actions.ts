"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

function normalizeDepartmentName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function slugifyDepartment(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, "-");
}

export async function createDepartment(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    return { error: "Department name is required." };
  }

  const normalized = normalizeDepartmentName(name);
  const slug = slugifyDepartment(name);

  const existing = await prisma.department.findFirst({
    where: {
      OR: [{ normalized }, { slug }],
    },
  });

  if (existing) {
    return { error: "Department already exists." };
  }

  await prisma.department.create({
    data: {
      name,
      normalized,
      slug,
    },
  });

  revalidatePath("/database");

  return { success: "Department created successfully." };
}

export async function deleteDepartment(formData: FormData) {
  const id = String(formData.get("id") ?? "");

  if (!id) {
    return { error: "Department id is required." };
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
    return { error: "Department not found." };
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

  return { success: "Department deleted successfully." };
}
