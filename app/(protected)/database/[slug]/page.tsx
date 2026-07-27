import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDatabaseErrorMessage } from "@/lib/database-error";
import { ArchiveContractDialog } from "@/components/database/archive-contract-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

function isPastDue(endDate: Date | null, lifecycle: string) {
  if (!endDate || lifecycle === "ARCHIVED" || lifecycle === "COMPLETED") {
    return false;
  }

  const endOfDueDate = new Date(endDate);
  endOfDueDate.setHours(23, 59, 59, 999);
  return endOfDueDate.getTime() < Date.now();
}

type ContractTableProps = {
  contracts: Array<{
    id: string;
    contractNo: string;
    title: string;
    vendorName: string | null;
    description: string | null;
    startDate: Date | null;
    endDate: Date | null;
    completionDate: Date | null;
    contractValue: unknown;
    lifecycle: "ACTIVE" | "COMPLETED" | "CANCELLED" | "ARCHIVED";
    _count: {
      spks: number;
    };
  }>;
  departmentSlug: string;
  emptyMessage: string;
};

function ContractTable({
  contracts,
  departmentSlug,
  emptyMessage,
}: ContractTableProps) {
  if (contracts.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="w-full rounded-md border">
      <Table
        className="min-w-[1380px]"
        containerClassName="max-h-[70vh] overflow-auto"
      >
        <TableHeader className="sticky top-0 z-30 bg-muted/40 shadow-sm">
          <TableRow>
            <TableHead className="sticky left-0 z-40 min-w-[150px] bg-muted/40 shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
              Contract No
            </TableHead>

            <TableHead className="min-w-[280px]">Title</TableHead>
            <TableHead className="min-w-[260px]">Vendor</TableHead>

            <TableHead className="whitespace-nowrap">Start Date</TableHead>

            <TableHead className="whitespace-nowrap">End Date</TableHead>

            <TableHead className="whitespace-nowrap">Completion Date</TableHead>

            <TableHead className="whitespace-nowrap text-center">
              Status
            </TableHead>

            <TableHead className="whitespace-nowrap text-right">
              Contract Value
            </TableHead>

            <TableHead className="text-center">SPKs</TableHead>

            <TableHead className="sticky right-0 z-40 min-w-[320px] bg-muted/40 text-right shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {contracts.map((contract) => (
            <TableRow key={contract.id}>
              <TableCell className="sticky left-0 z-20 whitespace-nowrap bg-card font-medium shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                {contract.contractNo}
              </TableCell>

              <TableCell>
                <div className="line-clamp-2">{contract.title}</div>
              </TableCell>

              <TableCell>
                <div className="line-clamp-2">{contract.vendorName ?? "-"}</div>
              </TableCell>

              <TableCell className="whitespace-nowrap">
                {formatDate(contract.startDate)}
              </TableCell>

              <TableCell className="whitespace-nowrap">
                <div className="flex flex-col items-start gap-1">
                  <span>{formatDate(contract.endDate)}</span>
                  {isPastDue(contract.endDate, contract.lifecycle) ? (
                    <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                      Past Due
                    </span>
                  ) : null}
                </div>
              </TableCell>

              <TableCell className="whitespace-nowrap">
                {formatDate(contract.completionDate)}
              </TableCell>

              <TableCell className="whitespace-nowrap text-center">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getLifecycleClassName(
                    contract.lifecycle,
                  )}`}
                >
                  {getLifecycleLabel(contract.lifecycle)}
                </span>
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
                    <Link href={`/database/${departmentSlug}/${contract.id}`}>
                      View SPKs
                    </Link>
                  </Button>

                  <Button variant="outline" size="sm" asChild>
                    <Link
                      href={`/dashboard/${departmentSlug}/${contract.id}`}
                    >
                      View Dashboard
                    </Link>
                  </Button>

                  {contract.lifecycle !== "ARCHIVED" ? (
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
                        contractValue: contract.contractValue?.toString() ?? "",
                        lifecycle: contract.lifecycle,
                      }}
                      departmentSlug={departmentSlug}
                    />
                  ) : null}

                  <ArchiveContractDialog
                    contractId={contract.id}
                    contractTitle={contract.title}
                    departmentSlug={departmentSlug}
                    lifecycle={contract.lifecycle}
                  />

                  {contract.lifecycle !== "ARCHIVED" ? (
                    <DeleteContractDialog
                      contractId={contract.id}
                      contractTitle={contract.title}
                      departmentSlug={departmentSlug}
                    />
                  ) : null}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function getLifecycleLabel(
  lifecycle: "ACTIVE" | "COMPLETED" | "CANCELLED" | "ARCHIVED",
) {
  switch (lifecycle) {
    case "ACTIVE":
      return "Active";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    case "ARCHIVED":
      return "Archived";
  }
}

function getLifecycleClassName(
  lifecycle: "ACTIVE" | "COMPLETED" | "CANCELLED" | "ARCHIVED",
) {
  switch (lifecycle) {
    case "ACTIVE":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "COMPLETED":
      return "border-green-200 bg-green-50 text-green-700";
    case "CANCELLED":
      return "border-red-200 bg-red-50 text-red-700";
    case "ARCHIVED":
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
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
  const currentContracts =
    department?.contracts.filter(
      (contract) => contract.lifecycle !== "ARCHIVED",
    ) ?? [];

  const archivedContracts =
    department?.contracts.filter(
      (contract) => contract.lifecycle === "ARCHIVED",
    ) ?? [];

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
          ) : (
            <Tabs defaultValue="current" className="space-y-4">
              <TabsList>
                <TabsTrigger value="current">
                  Current Contracts ({currentContracts.length})
                </TabsTrigger>

                <TabsTrigger value="archived">
                  Archived Contracts ({archivedContracts.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="current">
                <ContractTable
                  contracts={currentContracts}
                  departmentSlug={slug}
                  emptyMessage="No current contracts found for this department."
                />
              </TabsContent>

              <TabsContent value="archived">
                <ContractTable
                  contracts={archivedContracts}
                  departmentSlug={slug}
                  emptyMessage="No archived contracts found for this department."
                />
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
