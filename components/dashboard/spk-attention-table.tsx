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

  if (issue === "Behind Schedule") {
    return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400";
  }

  return "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400";
}

function getStatusLabel(status: SpkAttentionTableItem["status"]) {
  if (status === "DELAYED") return "Delayed";
  if (status === "COMPLETED") return "Completed";
  return "On-Time";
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
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>No SPK</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Contract</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Progress</TableHead>
            <TableHead className="text-right">SPK Value</TableHead>
            <TableHead className="text-right">Realization</TableHead>
            <TableHead className="text-right">Remaining</TableHead>
            <TableHead>Target Date</TableHead>
            <TableHead>Issue</TableHead>
            <TableHead className="text-right">View</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item) => (
            <TableRow key={item.spkId}>
              <TableCell className="font-medium">{item.noSpk}</TableCell>

              <TableCell className="min-w-[240px]">
                <div className="line-clamp-2">{item.judulSpk}</div>
              </TableCell>

              <TableCell className="min-w-[220px]">
                <div className="text-sm font-medium">{item.contractNo}</div>
                <div className="line-clamp-2 text-xs text-muted-foreground">
                  {item.contractTitle}
                </div>
              </TableCell>

              <TableCell>{getStatusLabel(item.status)}</TableCell>

              <TableCell className="text-right">
                {formatPercent(item.progressSpk)}
              </TableCell>

              <TableCell className="text-right">
                {formatCurrency(item.nilaiSpk)}
              </TableCell>

              <TableCell className="text-right">
                {formatCurrency(item.totalRealization)}
              </TableCell>

              <TableCell
                className={`text-right font-medium ${
                  item.remainingValue < 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-muted-foreground"
                }`}
              >
                {formatCurrency(item.remainingValue)}
              </TableCell>

              <TableCell>{formatDate(item.targetDate)}</TableCell>

              <TableCell>
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getIssueClasses(
                    item.issue,
                  )}`}
                >
                  {item.issue}
                </span>
              </TableCell>

              <TableCell className="text-right">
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
