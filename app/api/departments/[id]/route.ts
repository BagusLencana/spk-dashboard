import { NextResponse } from "next/server";
import {
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
} from "@/lib/services/department-service";
import { getCurrentUser } from "@/lib/auth";

type Props = {
  params: Promise<{ id: string }>;
};

async function authorizeAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (user.role !== "ADMIN" && user.role !== "SUPERADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  return null;
}

export async function GET(_: Request, { params }: Props) {
  const authError = await authorizeAdmin();
  if (authError) return authError;

  try {
    const { id } = await params;
    const department = await getDepartmentById(id);

    if (!department) {
      return NextResponse.json(
        { message: "Department not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(department);
  } catch (error) {
    console.error("GET /api/departments/[id] error:", error);
    return NextResponse.json(
      { message: "Failed to fetch department" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request, { params }: Props) {
  const authError = await authorizeAdmin();
  if (authError) return authError;

  try {
    const { id } = await params;
    const body = await req.json();
    const name = String(body?.name ?? "");

    const department = await updateDepartment(id, name);

    return NextResponse.json(department);
  } catch (error) {
    console.error("PATCH /api/departments/[id] error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to update department",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(_: Request, { params }: Props) {
  const authError = await authorizeAdmin();
  if (authError) return authError;

  try {
    const { id } = await params;
    await deleteDepartment(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/departments/[id] error:", error);
    return NextResponse.json(
      { message: "Failed to delete department" },
      { status: 400 },
    );
  }
}
