import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDatabaseErrorMessage } from "@/lib/database-error";
import { AddSpkDialog } from "@/components/database/add-spk-dialog";
import { EditSpkDialog } from "@/components/database/edit-spk-dialog";
import { DeleteSpkDialog } from "@/components/database/delete-spk-dialog";
import { SpkSearch } from "@/components/database/spk-search";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type PageProps = {
  params: Promise<{
    slug: string;
    contractId: string;
  }>;
  searchParams?: Promise<{
    spk?: string;
  }>;
};

function formatDate(date: Date | null) {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatCurrency(value: unknown) {
  if (value === null || value === undefined) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function DocumentReference({ value }: { value: string | null }) {
  const reference = value?.trim();

  if (!reference) {
    return (
      <span className="inline-flex whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
        Not Yet
      </span>
    );
  }

  return (
    <span
      className="inline-flex max-w-[180px] rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
      title={reference}
    >
      <span className="truncate">{reference}</span>
    </span>
  );
}

export default async function ContractDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { slug, contractId } = await params;
  const spkQuery = ((await searchParams)?.spk ?? "").trim();

  let department;
  let contract;
  let contractAudit: Array<{
    action: string;
    actorName: string | null;
    actorEmail: string | null;
  }> = [];

  try {
    department = await prisma.department.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    if (!department) {
      notFound();
    }

    contract = await prisma.contract.findFirst({
      where: {
        id: contractId,
        departmentId: department.id,
      },
      include: {
        createdBy: {
          select: {
            name: true,
            email: true,
          },
        },
        updatedBy: {
          select: {
            name: true,
            email: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        spks: {
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            noSpk: true,
            judulSpk: true,
            mulai: true,
            selesaiTarget: true,
            selesaiActual: true,
            nilaiSpk: true,
            realisasiAktual: true,
            area: true,
            statusSpk: true,
            progressSpk: true,
            purchaseRequest: true,
            releaseOrder: true,
            serviceAcceptance: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!contract) {
      notFound();
    }

    contractAudit = await prisma.auditLog.findMany({
      where: {
        entityType: "Contract",
        entityId: contract.id,
        action: {
          in: ["CREATE", "UPDATE"],
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      select: {
        action: true,
        actorName: true,
        actorEmail: true,
      },
    });
  } catch (error) {
    console.error("Contract detail page error:", error);
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contract Detail</h1>
          <p className="text-sm text-muted-foreground">
            Failed to load contract detail page.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-destructive">
            {getDatabaseErrorMessage(error)}
          </CardContent>
        </Card>

        <Button asChild variant="outline">
          <Link href="/database">Back to Database</Link>
        </Button>
      </div>
    );
  }

  const totalNilaiSpk = contract.spks.reduce(
    (sum, spk) => sum + Number(spk.nilaiSpk),
    0,
  );

  const totalRealisasi = contract.spks.reduce(
    (sum, spk) => sum + Number(spk.realisasiAktual),
    0,
  );

  const spkSearchItems = contract.spks.map((spk) => ({
    id: spk.id,
    noSpk: spk.noSpk,
    judulSpk: spk.judulSpk,
    contractNo: contract.contractNo,
    departmentName: department.name,
    href: `/database/${department.slug}/${contract.id}#spk-${spk.id}`,
  }));

  const normalizedSpkQuery = spkQuery.toLowerCase();
  const displayedSpks = normalizedSpkQuery
    ? contract.spks.filter((spk) =>
        spk.noSpk.toLowerCase().includes(normalizedSpkQuery),
      )
    : contract.spks;
  const isArchived = contract.lifecycle === "ARCHIVED";
  const createAudit = contractAudit.find((entry) => entry.action === "CREATE");
  const updateAudit = contractAudit.findLast(
    (entry) => entry.action === "UPDATE",
  );
  const createdByLabel =
    contract.createdByName ||
    contract.createdBy?.name ||
    contract.createdBy?.email ||
    createAudit?.actorName ||
    createAudit?.actorEmail ||
    "-";
  const updatedByLabel =
    contract.updatedByName ||
    contract.updatedBy?.name ||
    contract.updatedBy?.email ||
    updateAudit?.actorName ||
    updateAudit?.actorEmail ||
    createAudit?.actorName ||
    createAudit?.actorEmail ||
    "-";

  return (
    <div className="space-y-6">
      {isArchived ? (
        <div className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-sm text-slate-800">
          <p className="font-semibold">Archived contract — read-only</p>
          <p className="mt-1">
            Archived {formatDate(contract.archivedAt)}
            {contract.archivedByName
              ? ` by ${contract.archivedByName}`
              : ""}
            .
          </p>
          {contract.archiveReason ? (
            <p className="mt-2">
              <span className="font-medium">Reason:</span>{" "}
              {contract.archiveReason}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">
            <Link href="/database" className="hover:underline">
              Database
            </Link>{" "}
            /{" "}
            <Link
              href={`/database/${department.slug}`}
              className="hover:underline"
            >
              {department.name}
            </Link>{" "}
            / <span>{contract.contractNo}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            {contract.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Detail contract dan daftar SPK di bawah contract ini.
          </p>
        </div>

        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/database/${department.slug}`}>Back to Contracts</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Contract Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="font-medium">Contract No:</span>{" "}
              {contract.contractNo}
            </div>

            <div>
              <span className="font-medium">Department:</span>{" "}
              {contract.department.name}
            </div>

            <div>
              <span className="font-medium">Title:</span> {contract.title}
            </div>

            <div>
              <span className="font-medium">Vendor Name:</span>{" "}
              {contract.vendorName || "-"}
            </div>

            <div>
              <span className="font-medium">Start Date:</span>{" "}
              {formatDate(contract.startDate)}
            </div>

            <div>
              <span className="font-medium">End Date:</span>{" "}
              {formatDate(contract.endDate)}
            </div>

            <div>
              <span className="font-medium">Contract Value:</span>{" "}
              {formatCurrency(contract.contractValue)}
            </div>

            <div>
              <span className="font-medium">Created At:</span>{" "}
              {formatDate(contract.createdAt)}
            </div>

            <div>
              <span className="font-medium">Created By:</span>{" "}
              {createdByLabel}
            </div>

            <div>
              <span className="font-medium">Updated By:</span>{" "}
              {updatedByLabel}
            </div>

            <div className="sm:col-span-2">
              <span className="font-medium">Description:</span>{" "}
              {contract.description || "-"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <span className="font-medium">Total SPK:</span>{" "}
              {contract.spks.length}
            </div>

            <div>
              <span className="font-medium">Total Nilai SPK:</span>{" "}
              {formatCurrency(totalNilaiSpk)}
            </div>

            <div>
              <span className="font-medium">Total Realisasi:</span>{" "}
              {formatCurrency(totalRealisasi)}
            </div>

            <div>
              <span className="font-medium">Last Updated:</span>{" "}
              {formatDate(contract.updatedAt)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>SPK List</CardTitle>

          {!isArchived ? (
            <AddSpkDialog
              contractId={contract.id}
              departmentId={department.id}
              departmentSlug={department.slug}
            />
          ) : null}
        </CardHeader>

        <CardContent className="space-y-4">
          {contract.spks.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Belum ada SPK pada contract ini.
            </div>
          ) : (
            <>
              <SpkSearch
                spks={spkSearchItems}
                mode="filter"
                initialQuery={spkQuery}
              />

              <div className="w-full rounded-md border">
                <Table
                  className="min-w-[1750px]"
                  containerClassName="max-h-[70vh] overflow-auto"
                >
                  <TableHeader className="sticky top-0 z-30 bg-card shadow-sm">
                    <TableRow>
                      <TableHead className="sticky left-0 z-40 min-w-[190px] bg-card shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                        No SPK
                      </TableHead>
                      <TableHead>Judul SPK</TableHead>
                      <TableHead>Area</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Nilai SPK</TableHead>
                      <TableHead>Realisasi</TableHead>
                      <TableHead className="min-w-[150px]">
                        Purchase Request
                      </TableHead>
                      <TableHead className="min-w-[150px]">
                        Release Order
                      </TableHead>
                      <TableHead className="min-w-[170px]">
                        Service Acceptance
                      </TableHead>
                      <TableHead>Mulai</TableHead>
                      <TableHead>Selesai Target</TableHead>
                      <TableHead>Selesai Actual</TableHead>
                      <TableHead className="sticky right-0 z-40 min-w-[150px] bg-card text-right shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {displayedSpks.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={13}
                          className="h-24 text-center text-muted-foreground"
                        >
                          No SPK found for &quot;{spkQuery}&quot;.
                        </TableCell>
                      </TableRow>
                    ) : (
                      displayedSpks.map((spk) => (
                        <TableRow
                          key={spk.id}
                          id={`spk-${spk.id}`}
                          className="scroll-mt-28"
                        >
                          <TableCell className="sticky left-0 z-20 bg-card font-medium shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                            {spk.noSpk}
                          </TableCell>
                          <TableCell>{spk.judulSpk}</TableCell>
                          <TableCell>{spk.area || "-"}</TableCell>
                          <TableCell>{spk.statusSpk}</TableCell>
                          <TableCell>{formatCurrency(spk.nilaiSpk)}</TableCell>
                          <TableCell>
                            {formatCurrency(spk.realisasiAktual)}
                          </TableCell>
                          <TableCell>
                            <DocumentReference value={spk.purchaseRequest} />
                          </TableCell>
                          <TableCell>
                            <DocumentReference value={spk.releaseOrder} />
                          </TableCell>
                          <TableCell>
                            <DocumentReference value={spk.serviceAcceptance} />
                          </TableCell>
                          <TableCell>{formatDate(spk.mulai)}</TableCell>
                          <TableCell>{formatDate(spk.selesaiTarget)}</TableCell>
                          <TableCell>{formatDate(spk.selesaiActual)}</TableCell>
                          <TableCell className="sticky right-0 z-10 bg-card text-right shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                            <div className="flex justify-end gap-2">
                              {!isArchived ? <EditSpkDialog
                                spk={{
                                  id: spk.id,
                                  noSpk: spk.noSpk,
                                  judulSpk: spk.judulSpk,
                                  mulai: spk.mulai,
                                  selesaiTarget: spk.selesaiTarget,
                                  selesaiActual: spk.selesaiActual,
                                  nilaiSpk: Number(spk.nilaiSpk),
                                  realisasiAktual: Number(spk.realisasiAktual),
                                  purchaseRequest: spk.purchaseRequest,
                                  releaseOrder: spk.releaseOrder,
                                  serviceAcceptance: spk.serviceAcceptance,
                                  area: spk.area,
                                  statusSpk: spk.statusSpk,
                                }}
                                departmentSlug={department.slug}
                                contractId={contract.id}
                              /> : null}

                              {!isArchived ? <DeleteSpkDialog
                                spkId={spk.id}
                                spkTitle={spk.judulSpk}
                                departmentSlug={department.slug}
                                contractId={contract.id}
                              /> : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
