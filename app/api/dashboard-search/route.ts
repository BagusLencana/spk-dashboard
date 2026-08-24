import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (query.length < 2) {
    return NextResponse.json({ items: [] });
  }

  const [contracts, spks] = await Promise.all([
    prisma.contract.findMany({
      where: {
        contractNo: {
          contains: query,
          mode: "insensitive",
        },
      },
      orderBy: {
        contractNo: "asc",
      },
      take: 6,
      select: {
        id: true,
        contractNo: true,
        title: true,
        department: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    }),
    prisma.sPK.findMany({
      where: {
        noSpk: {
          contains: query,
          mode: "insensitive",
        },
      },
      orderBy: {
        noSpk: "asc",
      },
      take: 6,
      select: {
        id: true,
        noSpk: true,
        judulSpk: true,
        contract: {
          select: {
            id: true,
            contractNo: true,
            department: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    }),
  ]);

  const items = [
    ...contracts.map((contract) => ({
      id: contract.id,
      type: "Contract" as const,
      label: contract.contractNo,
      title: contract.title,
      context: contract.department.name,
      href: `/dashboard/${contract.department.slug}/${contract.id}`,
    })),
    ...spks.map((spk) => ({
      id: spk.id,
      type: "SPK" as const,
      label: spk.noSpk,
      title: spk.judulSpk,
      context: `${spk.contract.department.name} / ${spk.contract.contractNo}`,
      href: `/dashboard/${spk.contract.department.slug}/${spk.contract.id}/${spk.id}`,
    })),
  ];

  return NextResponse.json({ items });
}
