import { DepartmentForm } from "@/components/department/department-form";

export default function NewDepartmentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">New Department</h1>
        <p className="text-sm text-muted-foreground">
          Create a new department.
        </p>
      </div>

      <DepartmentForm mode="create" />
    </div>
  );
}
