import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ContractSummaryTableItem } from "@/lib/dashboard";

type ContractSummaryTableProps = {
  data: ContractSummaryTableItem[];
  slug: string;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function getStatusClasses(status: ContractSummaryTableItem["status"]) {
  if (status === "Over Allocated") {
    return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400";
  }

  if (status === "Nearly Full") {
    return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400";
  }

  return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400";
}

export function ContractSummaryTable({
  data,
  slug,
}: ContractSummaryTableProps) {
  if (data.length === 0) {
    return (
      <div className="flex min-h-[220px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        No contract data available for this department
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table
        className="min-w-[1250px]"
        containerClassName="max-h-[70vh] overflow-auto"
      >
        <TableHeader className="sticky top-0 z-30 bg-card shadow-sm">
          <TableRow>
            <TableHead className="sticky left-0 z-40 min-w-[150px] bg-card shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
              Contract No
            </TableHead>
            <TableHead>Title</TableHead>
            <TableHead className="text-right">Contract Value</TableHead>
            <TableHead className="text-right">SPK Value</TableHead>
            <TableHead className="text-right">Realization</TableHead>
            <TableHead className="text-right">SPK Count</TableHead>
            <TableHead className="text-right">Allocation %</TableHead>
            <TableHead className="text-right">Realization %</TableHead>
            <TableHead className="text-right">Remaining</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="sticky right-0 z-40 min-w-[130px] bg-card text-center shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item) => (
            <TableRow key={item.contractId}>
              <TableCell className="sticky left-0 z-20 bg-card font-medium shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                {item.contractNo}
              </TableCell>

              <TableCell className="min-w-[240px]">
                <div className="line-clamp-2">{item.title}</div>
              </TableCell>

              <TableCell className="text-right">
                {formatCurrency(item.contractValue)}
              </TableCell>

              <TableCell className="text-right">
                {formatCurrency(item.totalSpkValue)}
              </TableCell>

              <TableCell className="text-right">
                {formatCurrency(item.totalRealization)}
              </TableCell>

              <TableCell className="text-right">
                {item.spkCount.toLocaleString("id-ID")}
              </TableCell>

              <TableCell
                className={`text-right font-medium ${
                  item.allocationPercent > 100
                    ? "text-red-600 dark:text-red-400"
                    : item.allocationPercent >= 90
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {formatPercent(item.allocationPercent)}
              </TableCell>

              <TableCell className="text-right">
                {formatPercent(item.realizationPercent)}
              </TableCell>

              <TableCell
                className={`text-right font-medium ${
                  item.remainingAllocation < 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {formatCurrency(item.remainingAllocation)}
              </TableCell>

              <TableCell>
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                    item.status,
                  )}`}
                >
                  {item.status}
                </span>
              </TableCell>

              <TableCell className="sticky right-0 z-10 bg-card text-center shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                <Link
                  href={`/dashboard/${slug}/${item.contractId}`}
                  className="inline-flex h-9 items-center justify-center rounded-md border px-3 text-sm font-medium transition-colors hover:bg-muted"
                >
                  View Detail
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
