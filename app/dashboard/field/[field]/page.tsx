import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer } from "lucide-react";

import {
  getFieldDashboardOverview,
  getFieldDepartmentDashboardSummaries,
  getFieldDepartmentComparisonData,
} from "@/lib/dashboard";
import { OverviewCards } from "@/components/dashboard/overview-cards";
import { DepartmentSummaryCard } from "@/components/dashboard/department-summary-card";
import { DepartmentComparisonCharts } from "@/components/dashboard/department-comparison-charts";
import { DashboardScopeSelector } from "@/components/dashboard/dashboard-scope-selector";
import type { DashboardScope } from "@/lib/dashboard";

type PageProps = {
  params: Promise<{
    field: string;
  }>;
  searchParams?: Promise<{ view?: string }>;
};

const fieldMap = {
  osf: {
    label: "OSF Zona 7",
    fieldArea: "OSF_ZONA_7",
  },
  subang: {
    label: "Field Subang",
    fieldArea: "FIELD_SUBANG",
  },
  jatibarang: {
    label: "Field Jatibarang",
    fieldArea: "FIELD_JATIBARANG",
  },
  ogt: {
    label: "Field OGT",
    fieldArea: "FIELD_OGT",
  },
  tambun: {
    label: "Field Tambun",
    fieldArea: "FIELD_TAMBUN",
  },
} as const;

export default async function FieldDashboardPage({
  params,
  searchParams,
}: PageProps) {
  const { field } = await params;
  const scope: DashboardScope =
    (await searchParams)?.view === "archived" ? "archived" : "current";
  const selectedField = fieldMap[field as keyof typeof fieldMap];

  if (!selectedField) {
    notFound();
  }

  const [overview, departmentSummaries, comparisonData] = await Promise.all([
    getFieldDashboardOverview(selectedField.fieldArea, scope),
    getFieldDepartmentDashboardSummaries(selectedField.fieldArea, scope),
    getFieldDepartmentComparisonData(selectedField.fieldArea, scope),
  ]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Contract Monitoring Dashboard {selectedField.label}
          </h1>

          <p className="text-sm text-muted-foreground">
            Executive monitoring summary across departments, contracts, and SPK
            performance under {selectedField.label}.
          </p>
        </div>

        {scope === "current" ? (
          <Link
            href={`/report/${field}`}
            target="_blank"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </Link>
        ) : null}
      </section>

      <DashboardScopeSelector
        scope={scope}
        basePath={`/dashboard/field/${field}`}
      />

      {scope === "archived" ? (
        <section className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-sm text-slate-800">
          <p className="font-semibold">Archived historical dashboard</p>
          <p className="mt-1">
            These values include archived contracts under {selectedField.label}{" "}
            only.
          </p>
        </section>
      ) : null}

      <OverviewCards overview={overview} />

      <DepartmentComparisonCharts data={comparisonData} />

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Department Monitoring Summary
          </h2>
          <p className="text-sm text-muted-foreground">
            Overview of contract count, SPK status, and value realization for
            each department under {selectedField.label}.
          </p>
        </div>

        {departmentSummaries.length === 0 ? (
          <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            No department data available yet.
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {departmentSummaries.map((item) => (
              <DepartmentSummaryCard
                key={item.id}
                item={item}
                scope={scope}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
