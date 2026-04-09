import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function normalizeDepartmentName(value: string) {
  return value.trim().toLowerCase();
}

function toDepartmentSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

async function main() {
  const departments = [
    "OSF",
    "Construction",
    "HSSE",
    "Operation",
    "Maintenance",
    "Engineering",
  ];

  for (const name of departments) {
    const normalized = normalizeDepartmentName(name);
    const slug = toDepartmentSlug(name);

    const existing = await prisma.department.findUnique({
      where: { normalized },
    });

    if (existing) {
      console.log(`Department already exists: ${name}`);
      continue;
    }

    await prisma.department.create({
      data: {
        name,
        normalized,
        slug,
      },
    });

    console.log(`Created department: ${name}`);
  }

  console.log("✅ Department seed finished");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
