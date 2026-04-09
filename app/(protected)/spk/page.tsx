import { prisma } from "@/lib/prisma";
import { SpkDepartmentTestForm } from "@/components/spk/spk-department-test-form";

export default async function SpkPage() {
  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">SPK</h1>
        <p className="text-sm text-muted-foreground">
          Test department input from SPK form.
        </p>
      </div>

      <SpkDepartmentTestForm departments={departments} />
    </div>
  );
}
