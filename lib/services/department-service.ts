import { prisma } from "@/lib/prisma";
import {
  normalizeDepartmentName,
  toDepartmentDisplayName,
  toDepartmentSlug,
} from "@/lib/department-utils";

export async function getDepartments() {
  return prisma.department.findMany({
    orderBy: { name: "asc" },
  });
}

export async function getDepartmentById(id: string) {
  return prisma.department.findUnique({
    where: { id },
  });
}

export async function createDepartment(rawName: string) {
  const normalized = normalizeDepartmentName(rawName);

  if (!normalized) {
    throw new Error("Department name is required");
  }

  const existing = await prisma.department.findUnique({
    where: { normalized },
  });

  if (existing) {
    return existing;
  }

  const displayName = toDepartmentDisplayName(rawName);
  let slug = toDepartmentSlug(rawName);

  if (!slug) {
    throw new Error("Invalid department name");
  }

  const slugExists = await prisma.department.findUnique({
    where: { slug },
  });

  if (slugExists) {
    slug = `${slug}-${Date.now()}`;
  }

  return prisma.department.create({
    data: {
      name: displayName,
      normalized,
      slug,
    },
  });
}

export async function updateDepartment(id: string, rawName: string) {
  const normalized = normalizeDepartmentName(rawName);

  if (!normalized) {
    throw new Error("Department name is required");
  }

  const existing = await prisma.department.findFirst({
    where: {
      normalized,
      NOT: { id },
    },
  });

  if (existing) {
    throw new Error("Department already exists");
  }

  const displayName = toDepartmentDisplayName(rawName);
  let slug = toDepartmentSlug(rawName);

  const slugOwner = await prisma.department.findFirst({
    where: {
      slug,
      NOT: { id },
    },
  });

  if (slugOwner) {
    slug = `${slug}-${Date.now()}`;
  }

  return prisma.department.update({
    where: { id },
    data: {
      name: displayName,
      normalized,
      slug,
    },
  });
}

export async function deleteDepartment(id: string) {
  return prisma.department.delete({
    where: { id },
  });
}

// export async function deleteDepartment(id: string) {
//   const contractCount = await prisma.contract.count({
//     where: { departmentId: id },
//   });

//   if (contractCount > 0) {
//     throw new Error("Department is being used and cannot be deleted.");
//   }

//   return prisma.department.delete({
//     where: { id },
//   });
// }
