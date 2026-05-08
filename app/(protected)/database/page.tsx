import Link from "next/link";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getDatabaseErrorMessage } from "@/lib/database-error";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AddDepartmentDialog } from "@/components/database/add-department-dialog";
import { EditDepartmentDialog } from "@/components/database/edit-department-dialog";
import { DeleteDepartmentDialog } from "@/components/database/delete-department-dialog";
import { SpkSearch } from "@/components/database/spk-search";

export default async function DatabasePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN" && user.role !== "SUPERADMIN") {
    redirect("/dashboard");
  }

  const { departments, errorMessage } = await prisma.department
    .findMany({
      orderBy: [
        {
          fieldArea: "asc",
        },
        {
          name: "asc",
        },
      ],
      include: {
        _count: {
          select: {
            contracts: true,
            spks: true,
          },
        },
      },
    })
    .then((data) => ({
      departments: data,
      errorMessage: null,
    }))
    .catch((error) => ({
      departments: [],
      errorMessage: getDatabaseErrorMessage(error),
    }));

  const spkSearchItems = await prisma.sPK
    .findMany({
      orderBy: {
        noSpk: "asc",
      },
      select: {
        id: true,
        noSpk: true,
        judulSpk: true,
        contractId: true,
        contract: {
          select: {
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
    })
    .then((spks) =>
      spks.map((spk) => ({
        id: spk.id,
        noSpk: spk.noSpk,
        judulSpk: spk.judulSpk,
        contractNo: spk.contract.contractNo,
        departmentName: spk.contract.department.name,
        href: `/database/${spk.contract.department.slug}/${spk.contractId}#spk-${spk.id}`,
      })),
    )
    .catch(() => []);

  function formatFieldArea(fieldArea: string) {
    switch (fieldArea) {
      case "OSF_ZONA_7":
        return "OSF Zona 7";
      case "FIELD_SUBANG":
        return "Field Subang";
      case "FIELD_JATIBARANG":
        return "Field Jatibarang";
      case "FIELD_OGT":
        return "Field OGT";
      case "FIELD_TAMBUN":
        return "Field Tambun";
      default:
        return fieldArea;
    }
  }
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Database</h1>
          <p className="text-sm text-muted-foreground">
            Manage departments, contracts, and SPK data.
          </p>
        </div>

        <AddDepartmentDialog />
      </div>

      <SpkSearch spks={spkSearchItems} />

      <Card className="border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle>Departments</CardTitle>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-muted/40">
                <TableHead>Field / Area</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-center">Contracts</TableHead>
                <TableHead className="text-center">SPK</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {errorMessage ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {errorMessage}
                  </TableCell>
                </TableRow>
              ) : departments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No departments found.
                  </TableCell>
                </TableRow>
              ) : (
                departments.map((department) => {
                  const isUsed =
                    department._count.contracts > 0 ||
                    department._count.spks > 0;

                  return (
                    <TableRow
                      key={department.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <TableCell>
                        <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs">
                          {formatFieldArea(department.fieldArea)}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {department.name}
                      </TableCell>

                      <TableCell className="text-center">
                        {department._count.contracts}
                      </TableCell>

                      <TableCell className="text-center">
                        {department._count.spks}
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/database/${department.slug}`}>
                              Open
                            </Link>
                          </Button>

                          <EditDepartmentDialog
                            id={department.id}
                            name={department.name}
                            fieldArea={department.fieldArea}
                          />

                          <DeleteDepartmentDialog
                            id={department.id}
                            name={department.name}
                            disabled={isUsed}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
