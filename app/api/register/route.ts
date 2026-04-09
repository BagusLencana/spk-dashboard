import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const { email, password } = body;

  // 1️⃣ hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // 2️⃣ save to database
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: "USER", // default role
    },
  });

  return NextResponse.json(user);
}
