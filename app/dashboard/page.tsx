import Link from "next/link";
import { Printer } from "lucide-react";

import {
  getDashboardOverview,
  getDepartmentDashboardSummaries,
  getDepartmentComparisonData,
} from "@/lib/dashboard";
import { OverviewCards } from "@/components/dashboard/overview-cards";
import { DepartmentSummaryCard } from "@/components/dashboard/department-summary-card";
import { DepartmentComparisonCharts } from "@/components/dashboard/department-comparison-charts";

export default async function DashboardPage() {
  const [overview, departmentSummaries, comparisonData] = await Promise.all([
    getDashboardOverview(),
    getDepartmentDashboardSummaries(),
    getDepartmentComparisonData(),
  ]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Contract Monitoring Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Executive monitoring summary across all departments, contracts, and
            SPK performance.
          </p>
        </div>

        <Link
          href="/report"
          target="_blank"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
        >
          <Printer className="h-4 w-4" />
          Print Report
        </Link>
      </section>

      <OverviewCards overview={overview} />

      <DepartmentComparisonCharts data={comparisonData} />

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Department Monitoring Summary
          </h2>
          <p className="text-sm text-muted-foreground">
            Overview of contract count, SPK status, and value realization for
            each department.
          </p>
        </div>

        {departmentSummaries.length === 0 ? (
          <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            No department data available yet.
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {departmentSummaries.map((item) => (
              <DepartmentSummaryCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
