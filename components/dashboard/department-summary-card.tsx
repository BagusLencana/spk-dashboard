import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DepartmentDashboardSummary,
  type DashboardScope,
} from "@/lib/dashboard";

type DepartmentSummaryCardProps = {
  item: DepartmentDashboardSummary;
  scope?: DashboardScope;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function DepartmentSummaryCard({
  item,
  scope = "current",
}: DepartmentSummaryCardProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl">{item.name}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {item.totalContracts} contract{item.totalContracts !== 1 ? "s" : ""} •{" "}
          {item.totalSpk} SPK
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">In Progress</p>
            <p className="mt-1 text-xl font-semibold">{item.onTimeSpk}</p>
          </div>

          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Delayed</p>
            <p className="mt-1 text-xl font-semibold">{item.delayedSpk}</p>
          </div>

          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="mt-1 text-xl font-semibold">{item.completedSpk}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">
              Total Contract Value
            </p>
            <p className="mt-1 text-sm font-semibold break-words">
              {formatCurrency(item.totalContractValue)}
            </p>
          </div>

          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Total SPK Value</p>
            <p className="mt-1 text-sm font-semibold break-words">
              {formatCurrency(item.totalSpkValue)}
            </p>
          </div>

          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Total Realization</p>
            <p className="mt-1 text-sm font-semibold break-words">
              {formatCurrency(item.totalRealization)}
            </p>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button asChild className="w-full">
          <Link
            href={`/dashboard/${item.slug}${
              scope === "archived" ? "?view=archived" : ""
            }`}
          >
            View Department Detail
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
