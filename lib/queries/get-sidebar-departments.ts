import { prisma } from "@/lib/prisma";

export async function getSidebarDepartments() {
  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  return departments;
}
