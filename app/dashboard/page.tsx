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
import { DashboardScopeSelector } from "@/components/dashboard/dashboard-scope-selector";
import type { DashboardScope } from "@/lib/dashboard";

const fieldLabels: Record<string, string> = {
  OSF_ZONA_7: "OSF Zona 7",
  FIELD_SUBANG: "Field Subang",
  FIELD_JATIBARANG: "Field Jatibarang",
  FIELD_OGT: "Field OGT",
  FIELD_TAMBUN: "Field Tambun",
};

const fieldOrder = [
  "OSF_ZONA_7",
  "FIELD_SUBANG",
  "FIELD_JATIBARANG",
  "FIELD_OGT",
  "FIELD_TAMBUN",
];

type PageProps = {
  searchParams?: Promise<{ view?: string }>;
};

export default async function DashboardPage({ searchParams }: PageProps) {
  const scope: DashboardScope =
    (await searchParams)?.view === "archived" ? "archived" : "current";

  const [overview, departmentSummaries, comparisonData] = await Promise.all([
    getDashboardOverview(scope),
    getDepartmentDashboardSummaries(scope),
    getDepartmentComparisonData(scope),
  ]);

  const groupedDepartments = departmentSummaries.reduce(
    (acc, item) => {
      const fieldArea = item.fieldArea ?? "UNKNOWN";

      if (!acc[fieldArea]) {
        acc[fieldArea] = [];
      }

      acc[fieldArea].push(item);
      return acc;
    },
    {} as Record<string, typeof departmentSummaries>,
  );

  const sortedFieldAreas = Object.keys(groupedDepartments).sort((a, b) => {
    const indexA = fieldOrder.indexOf(a);
    const indexB = fieldOrder.indexOf(b);

    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;

    return indexA - indexB;
  });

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

        {scope === "current" ? (
          <Link
            href="/report"
            target="_blank"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </Link>
        ) : null}
      </section>

      <DashboardScopeSelector scope={scope} basePath="/dashboard" />

      {scope === "archived" ? (
        <section className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-sm text-slate-800">
          <p className="font-semibold">Archived historical dashboard</p>
          <p className="mt-1">
            These values include archived contracts only and are excluded from
            current operational totals.
          </p>
        </section>
      ) : null}

      <OverviewCards overview={overview} />

      <DepartmentComparisonCharts data={comparisonData} />

      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Department Monitoring Summary
          </h2>
          <p className="text-sm text-muted-foreground">
            Overview of contract count, SPK status, and value realization for
            each department, grouped by field.
          </p>
        </div>

        {departmentSummaries.length === 0 ? (
          <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            No department data available yet.
          </div>
        ) : (
          <div className="space-y-10">
            {sortedFieldAreas.map((fieldArea) => {
              const departments = groupedDepartments[fieldArea];

              return (
                <section key={fieldArea} className="space-y-4">
                  <div className="rounded-lg border bg-muted/40 px-4 py-3">
                    <h3 className="text-lg font-semibold tracking-tight">
                      {fieldLabels[fieldArea] ?? fieldArea}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {departments.length} departments
                    </p>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2">
                    {departments.map((item) => (
                      <DepartmentSummaryCard
                        key={item.id}
                        item={item}
                        scope={scope}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
