import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SpkAttentionTableItem } from "@/lib/dashboard";

type SpkAttentionTableProps = {
  data: SpkAttentionTableItem[];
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

function formatDate(value: Date | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getIssueClasses(issue: SpkAttentionTableItem["issue"]) {
  if (issue === "Delayed") {
    return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400";
  }

  if (issue === "Exceeded Budget") {
    return "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400";
  }

  return "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400";
}

function getStatusLabel(status: SpkAttentionTableItem["status"]) {
  if (status === "DELAYED") return "Delayed";
  if (status === "COMPLETED") return "Completed";
  return "In Progress";
}

export function SpkAttentionTable({ data }: SpkAttentionTableProps) {
  if (data.length === 0) {
    return (
      <div className="flex min-h-[220px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        No SPK currently needs attention
      </div>
    );
  }

  return (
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
            <TableHead>Title</TableHead>
            <TableHead>Contract</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Timeline</TableHead>
            <TableHead className="text-right">SPK Value</TableHead>
            <TableHead className="text-right">Realization</TableHead>
            <TableHead className="text-right">Remaining</TableHead>
            <TableHead>Target Date</TableHead>
            <TableHead>Issue</TableHead>
            <TableHead className="sticky right-0 z-40 min-w-[110px] bg-card text-right shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
              View
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item) => (
            <TableRow key={item.spkId}>
              <TableCell className="sticky left-0 z-20 whitespace-nowrap bg-card font-medium shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                {item.noSpk}
              </TableCell>

              <TableCell className="min-w-[260px]">
                <div className="line-clamp-2">{item.judulSpk}</div>
              </TableCell>

              <TableCell className="min-w-[260px]">
                <div className="text-sm font-medium">{item.contractNo}</div>
                <div className="line-clamp-2 text-xs text-muted-foreground">
                  {item.contractTitle}
                </div>
              </TableCell>

              <TableCell className="whitespace-nowrap">
                {getStatusLabel(item.status)}
              </TableCell>

              <TableCell className="whitespace-nowrap text-right">
                {formatPercent(item.progressSpk)}
              </TableCell>

              <TableCell className="whitespace-nowrap text-right">
                {formatCurrency(item.nilaiSpk)}
              </TableCell>

              <TableCell className="whitespace-nowrap text-right">
                {formatCurrency(item.totalRealization)}
              </TableCell>

              <TableCell
                className={`whitespace-nowrap text-right font-medium ${
                  item.remainingValue < 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-muted-foreground"
                }`}
              >
                {formatCurrency(item.remainingValue)}
              </TableCell>

              <TableCell className="whitespace-nowrap">
                {formatDate(item.targetDate)}
              </TableCell>

              <TableCell>
                <span
                  className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${getIssueClasses(
                    item.issue,
                  )}`}
                >
                  {item.issue}
                </span>
              </TableCell>

              <TableCell className="sticky right-0 z-10 bg-card text-right shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)]">
                <Button asChild variant="outline" size="sm">
                  <Link
                    href={`/dashboard/${item.departmentSlug}/${item.contractId}/${item.spkId}`}
                  >
                    View
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
