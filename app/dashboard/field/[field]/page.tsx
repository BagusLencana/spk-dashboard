import { notFound } from "next/navigation";

import {
  getFieldDashboardOverview,
  getFieldDepartmentDashboardSummaries,
  getFieldDepartmentComparisonData,
} from "@/lib/dashboard";
import { OverviewCards } from "@/components/dashboard/overview-cards";
import { DepartmentSummaryCard } from "@/components/dashboard/department-summary-card";
import { DepartmentComparisonCharts } from "@/components/dashboard/department-comparison-charts";

type PageProps = {
  params: Promise<{
    field: string;
  }>;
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

export default async function FieldDashboardPage({ params }: PageProps) {
  const { field } = await params;
  const selectedField = fieldMap[field as keyof typeof fieldMap];

  if (!selectedField) {
    notFound();
  }

  const [overview, departmentSummaries, comparisonData] = await Promise.all([
    getFieldDashboardOverview(selectedField.fieldArea),
    getFieldDepartmentDashboardSummaries(selectedField.fieldArea),
    getFieldDepartmentComparisonData(selectedField.fieldArea),
  ]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">
          Field Dashboard
        </p>

        <h1 className="text-3xl font-bold tracking-tight">
          {selectedField.label} Monitoring Dashboard
        </h1>

        <p className="text-sm text-muted-foreground">
          Executive monitoring summary across departments, contracts, and SPK
          performance under {selectedField.label}.
        </p>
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
              <DepartmentSummaryCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
