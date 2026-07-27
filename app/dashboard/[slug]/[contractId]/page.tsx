import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SpkFinancialChart } from "@/components/dashboard/spk-financial-chart";
import { SpkTimelineChart } from "@/components/dashboard/spk-timeline-chart";
// import { PrintReportButton } from "@/components/dashboard/print-report-button";

type PageProps = {
  params: Promise<{
    slug: string;
    contractId: string;
  }>;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(date: Date | null) {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function isCancelledSpk(statusSpk: string | null) {
  const rawStatus = (statusSpk ?? "").toUpperCase();
  return rawStatus === "CANCELLED" || rawStatus === "CANCELED";
}

function getProgressTimeline(spk: {
  mulai: Date | null;
  selesaiTarget: Date | null;
}) {
  if (!spk.mulai || !spk.selesaiTarget) return 0;

  const start = new Date(spk.mulai).getTime();
  const target = new Date(spk.selesaiTarget).getTime();
  const now = Date.now();

  const totalDuration = target - start;
  const elapsedDuration = now - start;

  if (totalDuration <= 0) return 0;

  const progressTimeline = (elapsedDuration / totalDuration) * 100;

  return Math.max(0, Math.min(100, progressTimeline));
}

function getAllocationStatus(percent: number) {
  if (percent > 100) {
    return {
      label: "Over Allocated",
      className: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400",
    };
  }

  if (percent >= 90) {
    return {
      label: "Nearly Full",
      className:
        "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
    };
  }

  return {
    label: "Available",
    className:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  };
}

function getTimelineStatus(spk: {
  statusSpk: string | null;
  selesaiTarget: Date | null;
  selesaiActual: Date | null;
}) {
  const today = new Date();
  const rawStatus = (spk.statusSpk ?? "").toUpperCase();

  if (rawStatus === "CANCELLED" || rawStatus === "CANCELED") {
    return "CANCELLED";
  }

  if (rawStatus === "COMPLETED") {
    return "COMPLETED";
  }

  if (rawStatus === "DELAYED") {
    return "DELAYED";
  }

  if (spk.selesaiTarget && new Date(spk.selesaiTarget) < today) {
    return "DELAYED";
  }

  return "ON_TIME";
}

function getStatusBadgeClass(status: string) {
  if (status === "COMPLETED") {
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400";
  }

  if (status === "DELAYED") {
    return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400";
  }

  if (status === "CANCELLED") {
    return "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }

  return "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400";
}

function getStatusLabel(status: string) {
  if (status === "COMPLETED") return "Completed";
  if (status === "DELAYED") return "Delayed";
  if (status === "CANCELLED") return "Cancelled";
  return "In Progress";
}

export default async function ContractDashboardDetailPage({
  params,
}: PageProps) {
  const { slug, contractId } = await params;

  const contract = await prisma.contract.findFirst({
    where: {
      id: contractId,
      department: {
        slug,
      },
    },
    include: {
      department: true,
      spks: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!contract) {
    notFound();
  }

  const contractValue = Number(contract.contractValue);

  const countedSpks = contract.spks.filter(
    (spk) => !isCancelledSpk(spk.statusSpk),
  );

  const totalSpkCount = countedSpks.length;

  const totalSpkValue = countedSpks.reduce(
    (sum, spk) => sum + Number(spk.nilaiSpk),
    0,
  );

  const totalRealization = countedSpks.reduce(
    (sum, spk) => sum + Number(spk.realisasiAktual ?? 0),
    0,
  );

  const remainingAllocation = contractValue - totalSpkValue;
  const remainingAllocationToRealization = contractValue - totalRealization;

  const allocationPercent =
    contractValue > 0 ? (totalSpkValue / contractValue) * 100 : 0;

  const realizationVsContract =
    contractValue > 0 ? (totalRealization / contractValue) * 100 : 0;

  const realizationVsSpk =
    totalSpkValue > 0 ? (totalRealization / totalSpkValue) * 100 : 0;

  const allocationStatus = getAllocationStatus(allocationPercent);
  const now = new Date();

  const dueIn30DaysCount = countedSpks.filter((spk) => {
    const status = getTimelineStatus(spk);

    if (
      status === "COMPLETED" ||
      status === "CANCELLED" ||
      !spk.selesaiTarget
    ) {
      return false;
    }

    const diffMs = new Date(spk.selesaiTarget).getTime() - now.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    return diffDays >= 0 && diffDays <= 30;
  }).length;

  const financialChartData = countedSpks.map((spk) => ({
    id: spk.id,
    noSpk: spk.noSpk,
    title: spk.judulSpk,
    nilaiSpk: Number(spk.nilaiSpk),
    realisasi: Number(spk.realisasiAktual ?? 0),
    remaining: Number(spk.nilaiSpk) - Number(spk.realisasiAktual ?? 0),
  }));

  const timelineChartData = contract.spks.map((spk) => ({
    id: spk.id,
    noSpk: spk.noSpk,
    title: spk.judulSpk,
    mulai: spk.mulai,
    selesaiTarget: spk.selesaiTarget,
    selesaiActual: spk.selesaiActual,
    progressSpk: getProgressTimeline({
      mulai: spk.mulai,
      selesaiTarget: spk.selesaiTarget,
    }),
    statusSpk: spk.statusSpk,
  }));

  return (
    <div className="space-y-8">
      {contract.lifecycle === "ARCHIVED" ? (
        <div className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-sm text-slate-800">
          <p className="font-semibold">Archived contract dashboard</p>
          <p className="mt-1">
            This is a historical, read-only view. Archived{" "}
            {contract.archivedAt ? formatDate(contract.archivedAt) : "-"}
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

      <section className="space-y-4">
        <div className="text-sm text-muted-foreground">
          <Link
            href="/dashboard"
            className="transition-colors hover:text-foreground hover:underline"
          >
            Dashboard
          </Link>
          <span className="mx-2">/</span>
          <Link
            href={`/dashboard/${slug}`}
            className="transition-colors hover:text-foreground hover:underline"
          >
            {contract.department.name}
          </Link>
          <span className="mx-2">/</span>
          <span>{contract.contractNo}</span>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">
                {contract.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                Vendor:{" "}
                <span className="font-medium">
                  {contract.vendorName ?? "-"}
                </span>
              </p>
            </div>

            <p className="max-w-3xl text-sm text-muted-foreground">
              {contract.description ||
                "No description available for this contract."}
            </p>
          </div>

          {/* <div className="md:pt-1">
            <PrintReportButton slug={slug} contractId={contract.id} />
          </div> */}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-4">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle>Contract Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Contract No */}
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">Contract No</span>
              <span className="text-right font-semibold">
                {contract.contractNo}
              </span>
            </div>

            {/* Contract Value */}
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">
                Contract Value
              </span>
              <span className="text-right text-xl font-bold">
                {formatCurrency(contractValue)}
              </span>
            </div>

            {/* Completion Date */}
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">Completion</span>
              <span className="text-right font-medium">
                {formatDate(contract.startDate)} -{" "}
                {formatDate(contract.completionDate)}
              </span>
            </div>

            {/* Period */}
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">Period</span>
              <span className="text-right font-medium">
                {formatDate(contract.startDate)} -{" "}
                {formatDate(contract.endDate)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle>SPK Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">Total SPK</span>
              <span className="text-right text-xl font-bold">
                {totalSpkCount}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">
                Total SPK Value
              </span>
              <span className="text-right font-semibold">
                {formatCurrency(totalSpkValue)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">
                Due in 30 Days
              </span>
              <span className="text-right font-medium">{dueIn30DaysCount}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>Allocation Status</CardTitle>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${allocationStatus.className}`}
            >
              {allocationStatus.label}
            </span>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">
                Allocation Used as SPK
              </span>
              <span className="text-right text-xl font-bold">
                {formatPercent(allocationPercent)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">
                Remaining Contract to SPK
              </span>
              <span className="text-right font-semibold">
                {formatCurrency(remainingAllocation)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">
                Remaining Contract to Realization
              </span>
              <span className="text-right font-medium">
                {formatCurrency(remainingAllocationToRealization)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle>Realization Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">
                Total Realization
              </span>
              <span className="text-right text-xl font-bold">
                {formatCurrency(totalRealization)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-muted-foreground">vs Contract</span>
              <span className="text-right font-semibold">
                {formatPercent(realizationVsContract)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">
                vs SPK Value
              </span>
              <span className="text-right font-medium">
                {formatPercent(realizationVsSpk)}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle>SPK Financial Chart</CardTitle>
            <p className="text-sm text-muted-foreground">
              Each SPK is shown as one stacked bar: realization and remaining
              value.
            </p>
          </CardHeader>
          <CardContent>
            <SpkFinancialChart data={financialChartData} />
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle>SPK Timeline Chart</CardTitle>
            <p className="text-sm text-muted-foreground">
              Monitor SPKs that are delayed or approaching target date.
            </p>
          </CardHeader>
          <CardContent>
            <SpkTimelineChart data={timelineChartData} />
          </CardContent>
        </Card>
      </section>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle>SPK List</CardTitle>
          <p className="text-sm text-muted-foreground">
            Complete SPK list under this contract.
          </p>
        </CardHeader>

        <CardContent>
          {contract.spks.length === 0 ? (
            <div className="flex min-h-[180px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
              No SPK data available for this contract
            </div>
          ) : (
            <div className="w-full rounded-md border">
              <Table
                className="min-w-[1200px]"
                containerClassName="max-h-[70vh] overflow-auto"
              >
                <TableHeader className="sticky top-0 z-30 bg-card shadow-sm">
                  <TableRow>
                    <TableHead className="sticky left-0 z-40 min-w-[180px] bg-card shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                      No SPK
                    </TableHead>
                    <TableHead>Judul SPK</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Timeline</TableHead>
                    <TableHead className="text-right">Nilai SPK</TableHead>
                    <TableHead className="text-right">Realisasi</TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                    <TableHead className="text-right">Mulai</TableHead>
                    <TableHead className="text-right">Target</TableHead>
                    <TableHead className="sticky right-0 z-40 min-w-[130px] bg-card text-center shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                      Detail
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {contract.spks.map((spk) => {
                    const spkRealization = Number(spk.realisasiAktual ?? 0);
                    const spkRemaining = Number(spk.nilaiSpk) - spkRealization;
                    const status = getTimelineStatus(spk);
                    const progressTimeline = getProgressTimeline({
                      mulai: spk.mulai,
                      selesaiTarget: spk.selesaiTarget,
                    });

                    return (
                      <TableRow key={spk.id}>
                        <TableCell className="sticky left-0 z-20 whitespace-nowrap bg-card font-medium shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                          {spk.noSpk}
                        </TableCell>

                        <TableCell className="min-w-[260px]">
                          {spk.judulSpk}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          {spk.area ?? "-"}
                        </TableCell>

                        <TableCell>
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(
                              status,
                            )}`}
                          >
                            {getStatusLabel(status)}
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {progressTimeline.toFixed(1)}%
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {formatCurrency(Number(spk.nilaiSpk))}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {formatCurrency(spkRealization)}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {formatCurrency(spkRemaining)}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {formatDate(spk.mulai)}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {formatDate(spk.selesaiTarget)}
                        </TableCell>

                        <TableCell className="sticky right-0 z-10 bg-card text-center shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                          <Link
                            href={`/dashboard/${slug}/${contract.id}/${spk.id}`}
                            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-md border px-3 text-sm font-medium transition-colors hover:bg-muted"
                          >
                            View Detail
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
