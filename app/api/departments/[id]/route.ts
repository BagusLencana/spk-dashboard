import { NextResponse } from "next/server";
import {
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
} from "@/lib/services/department-service";

type Props = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, { params }: Props) {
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
