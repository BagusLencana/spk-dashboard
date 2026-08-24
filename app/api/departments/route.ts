import { NextResponse } from "next/server";
import {
  getDepartments,
  createDepartment,
} from "@/lib/services/department-service";
import { getCurrentUser } from "@/lib/auth";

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

export async function GET() {
  const authError = await authorizeAdmin();
  if (authError) return authError;

  try {
    const data = await getDepartments();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/departments error:", error);
    return NextResponse.json(
      { message: "Failed to fetch departments" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const authError = await authorizeAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const name = String(body?.name ?? "");

    const department = await createDepartment(name);

    return NextResponse.json(department, { status: 201 });
  } catch (error) {
    console.error("POST /api/departments error:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to create department",
      },
      { status: 400 },
    );
  }
}
