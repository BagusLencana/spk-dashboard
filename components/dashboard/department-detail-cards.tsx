import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DepartmentDetailSummary } from "@/lib/dashboard";

type DepartmentDetailCardsProps = {
  summary: DepartmentDetailSummary;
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

function getAllocationStatus(percent: number) {
  if (percent > 100) {
    return {
      label: "Over Allocated",
      className: "text-red-600 dark:text-red-400",
    };
  }

  if (percent >= 90) {
    return {
      label: "Nearly Full",
      className: "text-amber-600 dark:text-amber-400",
    };
  }

  return {
    label: "Available",
    className: "text-emerald-600 dark:text-emerald-400",
  };
}

type DetailRowProps = {
  label: string;
  value: string;
  valueClassName?: string;
};

function DetailRow({ label, value, valueClassName }: DetailRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={`text-right text-lg font-semibold tracking-tight ${valueClassName ?? ""}`}
      >
        {value}
      </span>
    </div>
  );
}

export function DepartmentDetailCards({ summary }: DepartmentDetailCardsProps) {
  const allocationStatus = getAllocationStatus(summary.spkToContractPercent);

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Contract Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <DetailRow
            label="Total Contracts"
            value={summary.totalContracts.toLocaleString("id-ID")}
          />
          <DetailRow
            label="Contract Value"
            value={formatCurrency(summary.totalContractValue)}
          />
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">SPK Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <DetailRow
            label="Total SPK"
            value={summary.totalSpk.toLocaleString("id-ID")}
          />
          <DetailRow
            label="SPK Value"
            value={formatCurrency(summary.totalSpkValue)}
          />
          <DetailRow
            label="SPK vs Contract"
            value={formatPercent(summary.spkToContractPercent)}
            valueClassName={allocationStatus.className}
          />
          <DetailRow
            label="Remaining Allocation"
            value={formatCurrency(summary.remainingContractAllocation)}
            valueClassName={
              summary.remainingContractAllocation < 0
                ? "text-red-600 dark:text-red-400"
                : "text-emerald-600 dark:text-emerald-400"
            }
          />
          <DetailRow
            label="Allocation Status"
            value={allocationStatus.label}
            valueClassName={allocationStatus.className}
          />
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">SPK Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <DetailRow
            label="In Progress"
            value={summary.onTimeSpk.toLocaleString("id-ID")}
          />
          <DetailRow
            label="Delayed"
            value={summary.delayedSpk.toLocaleString("id-ID")}
          />
          <DetailRow
            label="Completed"
            value={summary.completedSpk.toLocaleString("id-ID")}
          />
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Realization Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <DetailRow
            label="Total Realization"
            value={formatCurrency(summary.totalRealization)}
          />
          <DetailRow
            label="vs Contract"
            value={formatPercent(summary.contractRealizationPercent)}
          />
          <DetailRow
            label="vs SPK Value"
            value={formatPercent(summary.spkRealizationPercent)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
