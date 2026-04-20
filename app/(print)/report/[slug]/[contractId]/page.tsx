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
import { AutoPrint } from "@/components/print/auto-print";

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

function getAllocationStatus(percent: number) {
  if (percent > 100) {
    return {
      label: "Over Allocated",
      className: "bg-red-100 text-red-700",
    };
  }

  if (percent >= 90) {
    return {
      label: "Nearly Full",
      className: "bg-amber-100 text-amber-700",
    };
  }

  return {
    label: "Available",
    className: "bg-emerald-100 text-emerald-700",
  };
}

function getTimelineStatus(spk: {
  statusSpk: string | null;
  selesaiTarget: Date | null;
  selesaiActual: Date | null;
  progressSpk: number | null;
}) {
  const today = new Date();
  const rawStatus = (spk.statusSpk ?? "").toUpperCase();

  if (rawStatus === "CANCELLED" || rawStatus === "CANCELED") {
    return "CANCELLED";
  }

  const isCompleted =
    rawStatus === "COMPLETED" ||
    (spk.progressSpk ?? 0) >= 100 ||
    spk.selesaiActual !== null;

  if (isCompleted) return "COMPLETED";

  if (spk.selesaiTarget && new Date(spk.selesaiTarget) < today) {
    return "DELAYED";
  }

  return "ON_TIME";
}

function getStatusBadgeClass(status: string) {
  if (status === "COMPLETED") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (status === "DELAYED") {
    return "bg-red-100 text-red-700";
  }

  if (status === "CANCELLED") {
    return "bg-slate-200 text-slate-700";
  }

  return "bg-blue-100 text-blue-700";
}

function getStatusLabel(status: string) {
  if (status === "COMPLETED") return "Completed";
  if (status === "DELAYED") return "Delayed";
  if (status === "CANCELLED") return "Cancelled";
  return "On-Time";
}

export default async function ContractReportPage({ params }: PageProps) {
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

  return (
    <div className="space-y-8">
      <AutoPrint />

      <section className="border-b pb-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            SPK Monitoring Dashboard Report
          </h1>
          <p className="text-sm text-slate-600">
            Contract report for {contract.department.name}
          </p>
        </div>

        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <span className="font-semibold">Contract No:</span>{" "}
            {contract.contractNo}
          </div>
          <div>
            <span className="font-semibold">Vendor:</span>{" "}
            {contract.vendorName ?? "-"}
          </div>
          <div>
            <span className="font-semibold">Period:</span>{" "}
            {formatDate(contract.startDate)} - {formatDate(contract.endDate)}
          </div>
          <div>
            <span className="font-semibold">Printed At:</span>{" "}
            {new Intl.DateTimeFormat("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date())}
          </div>
        </div>

        <div className="mt-4">
          <h2 className="text-xl font-semibold">{contract.title}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {contract.description ||
              "No description available for this contract."}
          </p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Contract Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-slate-500">Contract Value</span>
              <span className="text-right text-lg font-bold">
                {formatCurrency(contractValue)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">Period</span>
              <span className="text-right font-medium">
                {formatDate(contract.startDate)} -{" "}
                {formatDate(contract.endDate)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>SPK Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-slate-500">Total SPK</span>
              <span className="text-right text-lg font-bold">
                {totalSpkCount}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-slate-500">Total SPK Value</span>
              <span className="text-right font-semibold">
                {formatCurrency(totalSpkValue)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">Due in 30 Days</span>
              <span className="text-right font-medium">{dueIn30DaysCount}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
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
              <span className="text-sm text-slate-500">Allocation Used</span>
              <span className="text-right text-lg font-bold">
                {formatPercent(allocationPercent)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">
                Remaining Allocation
              </span>
              <span className="text-right font-semibold">
                {formatCurrency(remainingAllocation)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Realization Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-slate-500">Total Realization</span>
              <span className="text-right text-lg font-bold">
                {formatCurrency(totalRealization)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <span className="text-sm text-slate-500">vs Contract</span>
              <span className="text-right font-semibold">
                {formatPercent(realizationVsContract)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">vs SPK Value</span>
              <span className="text-right font-medium">
                {formatPercent(realizationVsSpk)}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="space-y-1">
          <CardTitle>SPK Detail Report</CardTitle>
          <p className="text-sm text-slate-600">
            Detailed printable list of SPKs under this contract.
          </p>
        </CardHeader>
        <CardContent>
          {contract.spks.length === 0 ? (
            <div className="flex min-h-[180px] items-center justify-center rounded-md border border-dashed text-sm text-slate-500">
              No SPK data available for this contract
            </div>
          ) : (
            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No SPK</TableHead>
                    <TableHead>Judul SPK</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Progress</TableHead>
                    <TableHead className="text-right">Nilai SPK</TableHead>
                    <TableHead className="text-right">Realisasi</TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                    <TableHead className="text-right">Target Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contract.spks.map((spk) => {
                    const spkRealization = Number(spk.realisasiAktual ?? 0);
                    const spkRemaining = Number(spk.nilaiSpk) - spkRealization;
                    const status = getTimelineStatus(spk);

                    return (
                      <TableRow key={spk.id}>
                        <TableCell className="font-medium">
                          {spk.noSpk}
                        </TableCell>
                        <TableCell className="min-w-[240px]">
                          {spk.judulSpk}
                        </TableCell>
                        <TableCell>{spk.area ?? "-"}</TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(status)}`}
                          >
                            {getStatusLabel(status)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {spk.progressSpk ?? 0}%
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(Number(spk.nilaiSpk))}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(spkRealization)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(spkRemaining)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatDate(spk.selesaiTarget)}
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
