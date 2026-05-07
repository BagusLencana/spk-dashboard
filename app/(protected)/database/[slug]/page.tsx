import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDatabaseErrorMessage } from "@/lib/database-error";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AddContractDialog } from "@/components/database/add-contract-dialog";
import { EditContractDialog } from "@/components/database/edit-contract-dialog";
import { DeleteContractDialog } from "@/components/database/delete-contract-dialog";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function formatDate(date: Date | null) {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatCurrency(value: unknown) {
  if (!value) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export default async function DepartmentContractsPage({ params }: PageProps) {
  const { slug } = await params;

  const { department, errorMessage } = await prisma.department
    .findUnique({
      where: { slug },
      include: {
        contracts: {
          orderBy: {
            createdAt: "desc",
          },
          include: {
            _count: {
              select: {
                spks: true,
              },
            },
          },
        },
        _count: {
          select: {
            contracts: true,
            spks: true,
          },
        },
      },
    })
    .then((data) => ({
      department: data,
      errorMessage: null as string | null,
    }))
    .catch((error) => ({
      department: null,
      errorMessage: getDatabaseErrorMessage(error),
    }));

  if (!errorMessage && !department) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/database"
            className="text-sm text-muted-foreground hover:underline"
          >
            ← Back to Database
          </Link>

          <h1 className="text-2xl font-bold tracking-tight">
            {department ? `${department.name} Contracts` : "Contracts"}
          </h1>

          <p className="text-sm text-muted-foreground">
            {errorMessage
              ? "Contract data could not be loaded."
              : `Total Contracts: ${
                  department?._count.contracts ?? 0
                } | Total SPKs: ${department?._count.spks ?? 0}`}
          </p>
        </div>

        {!errorMessage && department ? (
          <AddContractDialog
            departmentId={department.id}
            departmentSlug={department.slug}
          />
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contract List</CardTitle>
        </CardHeader>

        <CardContent>
          {errorMessage ? (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              {errorMessage}
            </div>
          ) : department && department.contracts.length === 0 ? (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              No contracts found for this department.
            </div>
          ) : (
            <div className="max-h-[70vh] w-full overflow-auto rounded-md border">
              <Table className="min-w-[1250px]">
                <TableHeader className="sticky top-0 z-30 bg-muted/40 shadow-sm">
                  <TableRow>
                    <TableHead className="sticky left-0 z-40 w-[60px] bg-muted/40">
                      No
                    </TableHead>
                    <TableHead className="sticky left-[60px] z-40 min-w-[150px] bg-muted/40 shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                      Contract No
                    </TableHead>
                    <TableHead className="min-w-[280px]">Title</TableHead>
                    <TableHead className="min-w-[260px]">Vendor</TableHead>
                    <TableHead className="whitespace-nowrap">
                      Start Date
                    </TableHead>
                    <TableHead className="whitespace-nowrap">
                      End Date
                    </TableHead>
                    <TableHead className="whitespace-nowrap">
                      Completion Date
                    </TableHead>
                    <TableHead className="whitespace-nowrap text-right">
                      Contract Value
                    </TableHead>
                    <TableHead className="text-center">SPKs</TableHead>
                    <TableHead className="sticky right-0 z-40 min-w-[250px] bg-muted/40 text-right shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {department?.contracts.map((contract, index) => (
                    <TableRow key={contract.id}>
                      <TableCell className="sticky left-0 z-20 bg-card">
                        {index + 1}
                      </TableCell>

                      <TableCell className="sticky left-[60px] z-20 whitespace-nowrap bg-card font-medium shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                        {contract.contractNo}
                      </TableCell>

                      <TableCell>
                        <div className="line-clamp-2">{contract.title}</div>
                      </TableCell>

                      <TableCell>
                        <div className="line-clamp-2">
                          {contract.vendorName ?? "-"}
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {formatDate(contract.startDate)}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {formatDate(contract.endDate)}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {formatDate(contract.completionDate)}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-right">
                        {formatCurrency(contract.contractValue)}
                      </TableCell>

                      <TableCell className="text-center">
                        {contract._count.spks}
                      </TableCell>

                      <TableCell className="sticky right-0 z-10 bg-card shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/database/${slug}/${contract.id}`}>
                              View SPKs
                            </Link>
                          </Button>

                          <EditContractDialog
                            contract={{
                              id: contract.id,
                              contractNo: contract.contractNo,
                              title: contract.title,
                              vendorName: contract.vendorName,
                              description: contract.description,
                              startDate: contract.startDate,
                              endDate: contract.endDate,
                              completionDate: contract.completionDate,
                              contractValue:
                                contract.contractValue?.toString() ?? "",
                            }}
                            departmentSlug={slug}
                          />

                          <DeleteContractDialog
                            contractId={contract.id}
                            contractTitle={contract.title}
                            departmentSlug={slug}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
