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
              : `Total Contracts: ${department?._count.contracts ?? 0} | Total SPKs: ${department?._count.spks ?? 0}`}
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-5">No</TableHead>
                  <TableHead>Contract No</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead className="text-right">Contract Value</TableHead>
                  <TableHead className="text-center">SPKs</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {department?.contracts.map((contract, index) => (
                  <TableRow key={contract.id}>
                    <TableCell>{index + 1}</TableCell>

                    <TableCell className="font-medium">
                      {contract.contractNo}
                    </TableCell>

                    <TableCell>{contract.title}</TableCell>

                    <TableCell>{contract.vendorName ?? "-"}</TableCell>

                    <TableCell>
                      {contract.startDate
                        ? new Intl.DateTimeFormat("id-ID").format(
                            contract.startDate,
                          )
                        : "-"}
                    </TableCell>

                    <TableCell>
                      {contract.endDate
                        ? new Intl.DateTimeFormat("id-ID").format(
                            contract.endDate,
                          )
                        : "-"}
                    </TableCell>

                    <TableCell className="text-right">
                      {contract.contractValue
                        ? new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0,
                          }).format(Number(contract.contractValue))
                        : "-"}
                    </TableCell>

                    <TableCell className="text-center">
                      {contract._count.spks}
                    </TableCell>

                    <TableCell>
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
                            vendorName: contract.vendorName ?? "",
                            description: contract.description ?? "",
                            startDate: contract.startDate,
                            endDate: contract.endDate,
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
