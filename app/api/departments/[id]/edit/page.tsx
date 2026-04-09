import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DepartmentForm } from "@/components/department/department-form";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditDepartmentPage({ params }: Props) {
  const { id } = await params;

  const department = await prisma.department.findUnique({
    where: { id },
  });

  if (!department) return notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Department</h1>
        <p className="text-sm text-muted-foreground">
          Update department information.
        </p>
      </div>

      <DepartmentForm
        mode="edit"
        initialData={{
          id: department.id,
          name: department.name,
        }}
      />
    </div>
  );
}
