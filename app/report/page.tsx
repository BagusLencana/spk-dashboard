import {
  getDashboardOverview,
  getDepartmentComparisonData,
  getDepartmentDashboardSummaries,
  getDepartmentContractSummaryTableData,
  getDepartmentContractFinancialChartData,
  getDepartmentContractTimelineChartData,
} from "@/lib/dashboard";
import type { ReactNode } from "react";
import {
  ReportAllContractFinancialChart,
  ReportAllContractTimelineChart,
} from "@/components/report/report-all-contract-charts";

import { ReportDashboardCharts } from "@/components/report/report-dashboard-charts";
import { ReportContractDurationTable } from "@/components/report/report-contract-duration-table";

export const dynamic = "force-dynamic";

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

function formatCurrency(value: number | null | undefined) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value ?? 0);
}

function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "0.0%";
  }

  return `${value.toFixed(1)}%`;
}

function calculatePercent(numerator: number, denominator: number) {
  return denominator > 0 ? (numerator / denominator) * 100 : 0;
}

function KpiCard({
  title,
  tone,
  children,
}: {
  title: string;
  tone: "slate" | "blue" | "green" | "amber";
  children: ReactNode;
}) {
  const toneClass = {
    slate: "border-l-slate-500 bg-slate-50",
    blue: "border-l-blue-500 bg-blue-50",
    green: "border-l-emerald-500 bg-emerald-50",
    amber: "border-l-amber-500 bg-amber-50",
  }[tone];

  return (
    <div className={`report-kpi-card border border-l-4 p-4 ${toneClass}`}>
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-700">
        {title}
      </h3>

      {children}
    </div>
  );
}

function MetricRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: ReactNode;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-gray-200 pb-1 last:border-b-0">
      <span>{label}</span>
      <strong className={strong ? "text-base" : ""}>{value}</strong>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase().replace(/_/g, " ");
  const color =
    normalized === "ON TRACK" || normalized === "COMPLETED"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : normalized === "NEARLY FULL"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : normalized === "OVER ALLOCATED" || normalized === "DELAYED"
          ? "border-red-200 bg-red-50 text-red-800"
          : normalized === "IN PROGRESS" || normalized === "ON TIME"
            ? "border-blue-200 bg-blue-50 text-blue-800"
            : "border-slate-200 bg-slate-50 text-slate-700";

  return (
    <span
      className={`inline-flex min-w-20 justify-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${color}`}
    >
      {normalized === "ON TIME" ? "IN PROGRESS" : normalized}
    </span>
  );
}

function PrintSection({
  as: Component = "section",
  children,
  className = "",
}: {
  as?: "section" | "div";
  children: ReactNode;
  className?: string;
}) {
  return (
    <Component className={`print-section report-section ${className}`}>
      <div className="report-print-spacer" aria-hidden="true" />
      {children}
    </Component>
  );
}

export default async function ReportPage() {
  const [overview, comparisonData, departmentSummaries] = await Promise.all([
    getDashboardOverview(),
    getDepartmentComparisonData(),
    getDepartmentDashboardSummaries(),
  ]);

  const departmentContracts = await Promise.all(
    departmentSummaries.map(async (dept) => ({
      name: dept.name,
      slug: dept.slug,
      contracts: await getDepartmentContractSummaryTableData(dept.slug),
    })),
  );

  const departmentChartSections = await Promise.all(
    departmentSummaries.map(async (dept) => ({
      name: dept.name,
      slug: dept.slug,
      fieldArea: dept.fieldArea,
      financialData: await getDepartmentContractFinancialChartData(dept.slug),
      timelineData: await getDepartmentContractTimelineChartData(dept.slug),
    })),
  );

  const chartSectionsByField = departmentChartSections.reduce(
    (acc, dept) => {
      const fieldArea = dept.fieldArea ?? "UNKNOWN";

      if (!acc[fieldArea]) {
        acc[fieldArea] = [];
      }

      acc[fieldArea].push(dept);
      return acc;
    },
    {} as Record<string, typeof departmentChartSections>,
  );

  const sortedChartFieldAreas = Object.keys(chartSectionsByField).sort(
    (a, b) => {
      const indexA = fieldOrder.indexOf(a);
      const indexB = fieldOrder.indexOf(b);

      if (indexA === -1 && indexB === -1) return a.localeCompare(b);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;

      return indexA - indexB;
    },
  );

  const printedAt = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());

  const departmentSummaryRows = departmentSummaries.map((item) => {
    const spkUsagePercent = calculatePercent(
      item.totalSpkValue,
      item.totalContractValue,
    );
    const realizationVsContractPercent = calculatePercent(
      item.totalRealization,
      item.totalContractValue,
    );
    const realizationVsSpkPercent = calculatePercent(
      item.totalRealization,
      item.totalSpkValue,
    );
    const delayedPercent = calculatePercent(item.delayedSpk, item.totalSpk);

    return {
      ...item,
      spkUsagePercent,
      realizationVsContractPercent,
      realizationVsSpkPercent,
      delayedPercent,
      remainingBudget: item.totalContractValue - item.totalSpkValue,
    };
  });

  const allContractRows = departmentContracts.flatMap((dept) =>
    dept.contracts.map((contract) => ({
      ...contract,
      departmentName: dept.name,
    })),
  );

  const totalDelayedSpk = departmentSummaryRows.reduce(
    (sum, item) => sum + item.delayedSpk,
    0,
  );
  const overAllocatedContracts = allContractRows.filter(
    (item) => item.status === "Over Allocated",
  );
  const nearlyFullContracts = allContractRows.filter(
    (item) => item.status === "Nearly Full",
  );
  const highestRealizationDepartment = [...departmentSummaryRows].sort(
    (a, b) => b.realizationVsContractPercent - a.realizationVsContractPercent,
  )[0];
  const highestDelayedDepartment = [...departmentSummaryRows].sort(
    (a, b) => b.delayedSpk - a.delayedSpk,
  )[0];
  const highestRemainingBudgetDepartment = [...departmentSummaryRows].sort(
    (a, b) => b.remainingBudget - a.remainingBudget,
  )[0];
  const topContractsByValue = [...allContractRows]
    .sort((a, b) => b.contractValue - a.contractValue)
    .slice(0, 5);
  const topContractsByRemaining = [...allContractRows]
    .sort((a, b) => b.remainingAllocation - a.remainingAllocation)
    .slice(0, 5);
  const topOverAllocatedContracts = overAllocatedContracts
    .sort((a, b) => a.remainingAllocation - b.remainingAllocation)
    .slice(0, 5);
  const topDepartmentsByDelayed = [...departmentSummaryRows]
    .sort((a, b) => b.delayedSpk - a.delayedSpk)
    .slice(0, 5);

  return (
    <main className="report-page mx-auto min-h-screen w-[794px] bg-white px-10 py-8 text-black">
      <div className="report-print-footer">
        Generated by SPK Monitoring Dashboard &bull; Printed: {printedAt}
      </div>

      <section className="report-cover" aria-label="Report cover">
        <div className="report-cover-content">
          <p className="report-cover-kicker">PERTAMINA EP ZONA 7</p>
          <div className="report-cover-rule" />
          <h1>
            Contract &amp; SPK
            <br />
            Monitoring Report
          </h1>
          <p className="report-cover-subtitle">
            Executive overview of departmental contracts, SPK progress, and
            financial realization
          </p>
          <div className="report-cover-meta">
            <span>Executive Dashboard Report</span>
            <span>{printedAt}</span>
          </div>
        </div>
      </section>

      <PrintSection className="mb-5 border-b-4 border-[#58651f] pb-4 print:break-before-page">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#58651f]">
          PERTAMINA EP ZONA 7
        </p>

        <h1 className="mt-1 text-2xl font-bold uppercase">
          Contract &amp; SPK Monitoring Report
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          Executive dashboard overview across all departments, contracts, and
          SPK performance.
        </p>

        <p className="mt-3 text-xs font-medium text-gray-600">
          Printed: {printedAt}
        </p>
      </PrintSection>
      <PrintSection>
        <h2 className="text-lg font-semibold">Dashboard Overview</h2>

        <p className="mb-4 text-sm text-gray-600">
          General portfolio summary from the main dashboard.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <KpiCard title="Portfolio Overview" tone="slate">
            <div className="space-y-2 text-sm">
              <MetricRow
                label="Departments"
                value={overview.totalDepartments.toLocaleString("id-ID")}
                strong
              />
              <MetricRow
                label="Contracts"
                value={overview.totalContracts.toLocaleString("id-ID")}
                strong
              />
              <MetricRow
                label="Total SPK"
                value={overview.totalSpk.toLocaleString("id-ID")}
                strong
              />
            </div>
          </KpiCard>

          <KpiCard title="Contract Value" tone="blue">
            <div className="text-sm">
              <MetricRow
                label="Total Contract Value"
                value={formatCurrency(overview.totalContractValue)}
                strong
              />
            </div>
          </KpiCard>

          <KpiCard title="SPK Overview" tone="green">
            <div className="space-y-2 text-sm">
              <MetricRow
                label="Total SPK Value"
                value={formatCurrency(overview.totalSpkValue)}
                strong
              />
              <MetricRow
                label="SPK vs Contract"
                value={formatPercent(overview.spkToContractPercent)}
              />
              <MetricRow
                label="Remaining Allocation"
                value={formatCurrency(overview.remainingContractAllocation)}
              />
            </div>
          </KpiCard>

          <KpiCard title="Realization Overview" tone="amber">
            <div className="space-y-2 text-sm">
              <MetricRow
                label="Total Realization"
                value={formatCurrency(overview.totalRealization)}
                strong
              />
              <MetricRow
                label="vs Contract Value"
                value={formatPercent(overview.contractRealizationPercent)}
              />
              <MetricRow
                label="vs SPK Value"
                value={formatPercent(overview.spkRealizationPercent)}
              />
            </div>
          </KpiCard>
        </div>

      </PrintSection>

      <PrintSection className="mt-6">
        <h2 className="text-lg font-semibold">Executive Highlights</h2>

        <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
          <div className="border-l-4 border-l-red-500 bg-red-50 p-3">
            <p className="text-xs uppercase text-gray-600">Total Delayed SPK</p>
            <strong className="text-xl">{totalDelayedSpk}</strong>
          </div>
          <div className="border-l-4 border-l-red-500 bg-red-50 p-3">
            <p className="text-xs uppercase text-gray-600">
              Over Allocated Contracts
            </p>
            <strong className="text-xl">{overAllocatedContracts.length}</strong>
          </div>
          <div className="border-l-4 border-l-amber-500 bg-amber-50 p-3">
            <p className="text-xs uppercase text-gray-600">
              Nearly Full Contracts
            </p>
            <strong className="text-xl">{nearlyFullContracts.length}</strong>
          </div>
          <div className="border-l-4 border-l-green-500 bg-green-50 p-3">
            <p className="text-xs uppercase text-gray-600">
              Highest Realization
            </p>
            <strong>{highestRealizationDepartment?.name ?? "-"}</strong>
            <p className="text-xs">
              {formatPercent(
                highestRealizationDepartment?.realizationVsContractPercent,
              )}
            </p>
          </div>
          <div className="border-l-4 border-l-red-500 bg-red-50 p-3">
            <p className="text-xs uppercase text-gray-600">
              Highest Delayed SPK
            </p>
            <strong>{highestDelayedDepartment?.name ?? "-"}</strong>
            <p className="text-xs">
              {highestDelayedDepartment?.delayedSpk ?? 0} delayed SPK
            </p>
          </div>
          <div className="border-l-4 border-l-blue-500 bg-blue-50 p-3">
            <p className="text-xs uppercase text-gray-600">
              Highest Remaining Budget
            </p>
            <strong>{highestRemainingBudgetDepartment?.name ?? "-"}</strong>
            <p className="text-xs">
              {formatCurrency(
                highestRemainingBudgetDepartment?.remainingBudget,
              )}
            </p>
          </div>
        </div>
      </PrintSection>

      <PrintSection className="mt-6 print:break-before-page">
        <h2 className="text-lg font-semibold">Executive Summary</h2>

        <p className="mb-3 text-sm text-gray-600">
          Compact ranking of contract exposure, available allocation, and
          attention areas.
        </p>

        <div className="grid grid-cols-2 gap-4 text-[11px]">
          <div className="report-table-block">
            <h3 className="mb-2 text-sm font-semibold">
              Top 5 Contracts by Contract Value
            </h3>
            <table className="report-table w-full border-collapse">
              <tbody>
                {topContractsByValue.map((item) => (
                  <tr key={`value-${item.contractId}`}>
                    <td className="border p-2">
                      <strong>{item.contractNo}</strong>
                      <br />
                      <span className="text-gray-600">{item.departmentName}</span>
                    </td>
                    <td className="border p-2 text-right">
                      {formatCurrency(item.contractValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="report-table-block">
            <h3 className="mb-2 text-sm font-semibold">
              Top 5 Contracts by Remaining Allocation
            </h3>
            <table className="report-table w-full border-collapse">
              <tbody>
                {topContractsByRemaining.map((item) => (
                  <tr key={`remaining-${item.contractId}`}>
                    <td className="border p-2">
                      <strong>{item.contractNo}</strong>
                      <br />
                      <span className="text-gray-600">{item.departmentName}</span>
                    </td>
                    <td className="border p-2 text-right">
                      {formatCurrency(item.remainingAllocation)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="report-table-block">
            <h3 className="mb-2 text-sm font-semibold">
              Top 5 Over Allocated Contracts
            </h3>
            <table className="report-table w-full border-collapse">
              <tbody>
                {topOverAllocatedContracts.length === 0 ? (
                  <tr>
                    <td className="border p-2 text-gray-500">
                      No over allocated contract found.
                    </td>
                  </tr>
                ) : (
                  topOverAllocatedContracts.map((item) => (
                    <tr key={`over-${item.contractId}`}>
                      <td className="border p-2">
                        <strong>{item.contractNo}</strong>
                        <br />
                        <span className="text-gray-600">
                          {item.departmentName}
                        </span>
                      </td>
                      <td className="border p-2 text-right text-red-700">
                        {formatCurrency(item.remainingAllocation)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="report-table-block">
            <h3 className="mb-2 text-sm font-semibold">
              Top 5 Departments by Delayed SPK
            </h3>
            <table className="report-table w-full border-collapse">
              <tbody>
                {topDepartmentsByDelayed.map((item) => (
                  <tr key={`delayed-${item.id}`}>
                    <td className="border p-2">
                      <strong>{item.name}</strong>
                    </td>
                    <td className="border p-2 text-right">
                      {item.delayedSpk} ({formatPercent(item.delayedPercent)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </PrintSection>

      <PrintSection className="mt-6 print:break-before-page">
        <h2 className="text-lg font-semibold">Department Monitoring Summary</h2>

        <p className="mb-4 text-sm text-gray-600">
          Overview of contract count, SPK status, and value realization for each
          department.
        </p>

        <table className="report-table w-full border-collapse text-[9px]">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left">Department</th>
              <th className="border p-2 text-right">Contracts</th>
              <th className="border p-2 text-right">SPK</th>
              <th className="border p-2 text-right">In Progress</th>
              <th className="border p-2 text-right">Delayed</th>
              <th className="border p-2 text-right">Completed</th>
              <th className="border p-2 text-right">Contract Value</th>
              <th className="border p-2 text-right">SPK Value</th>
              <th className="border p-2 text-right">Realization</th>
              <th className="border p-2 text-right">SPK Usage</th>
              <th className="border p-2 text-right">Real. vs Contract</th>
              <th className="border p-2 text-right">Real. vs SPK</th>
              <th className="border p-2 text-right">Delayed %</th>
            </tr>
          </thead>

          <tbody>
            {departmentSummaryRows.map((item) => (
              <tr key={item.id}>
                <td className="border p-2 font-semibold">{item.name}</td>
                <td className="border p-2 text-right">{item.totalContracts}</td>
                <td className="border p-2 text-right">{item.totalSpk}</td>
                <td className="border p-2 text-right">{item.onTimeSpk}</td>
                <td className="border p-2 text-right">{item.delayedSpk}</td>
                <td className="border p-2 text-right">{item.completedSpk}</td>
                <td className="border p-2 text-right">
                  {formatCurrency(item.totalContractValue)}
                </td>
                <td className="border p-2 text-right">
                  {formatCurrency(item.totalSpkValue)}
                </td>
                <td className="border p-2 text-right">
                  {formatCurrency(item.totalRealization)}
                </td>
                <td className="border p-2 text-right">
                  {formatPercent(item.spkUsagePercent)}
                </td>
                <td className="border p-2 text-right">
                  {formatPercent(item.realizationVsContractPercent)}
                </td>
                <td className="border p-2 text-right">
                  {formatPercent(item.realizationVsSpkPercent)}
                </td>
                <td className="border p-2 text-right">
                  {formatPercent(item.delayedPercent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </PrintSection>
      <PrintSection className="mt-6 print:break-before-page">
        <h2 className="text-lg font-semibold">Dashboard Charts</h2>

        <p className="mb-4 text-sm text-gray-600">
          Operational and financial distribution across departments.
        </p>

        <ReportDashboardCharts data={comparisonData} />
      </PrintSection>
      {departmentContracts.map((dept) => (
        <PrintSection
          key={dept.slug}
          as="div"
          className="report-table-block mb-6"
        >
          <h3 className="mb-2 text-base font-semibold">{dept.name}</h3>

          <table className="report-table w-full border-collapse text-[11px]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-left">Contract No</th>
                <th className="border p-2 text-left">Title</th>
                <th className="border p-2 text-right">Contract Value</th>
                <th className="border p-2 text-right">SPK Value</th>
                <th className="border p-2 text-right">Realization</th>
                <th className="border p-2 text-right">Remaining</th>
                <th className="border p-2 text-right">Status</th>
              </tr>
            </thead>

            <tbody>
              {dept.contracts.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border p-4 text-center text-gray-500"
                  >
                    No contract data available for this department.
                  </td>
                </tr>
              ) : (
                dept.contracts.map((c) => (
                  <tr key={c.contractId}>
                    <td className="border p-2">{c.contractNo}</td>
                    <td className="border p-2">{c.title}</td>

                    <td className="border p-2 text-right">
                      {formatCurrency(c.contractValue)}
                    </td>

                    <td className="border p-2 text-right">
                      {formatCurrency(c.totalSpkValue)}
                    </td>

                    <td className="border p-2 text-right">
                      {formatCurrency(c.totalRealization)}
                    </td>

                    <td className="border p-2 text-right">
                      {formatCurrency(c.remainingAllocation)}
                    </td>

                    <td className="border p-2 text-right">
                      <StatusBadge status={c.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </PrintSection>
      ))}
      <PrintSection className="mt-6 print:break-before-page">
        <h2 className="text-lg font-semibold">Contract Charts by Field</h2>

        <p className="mb-4 text-sm text-gray-600">
          Financial and timeline comparison separated by field so each chart has
          enough print space.
        </p>

        {sortedChartFieldAreas.map((fieldArea, index) => {
          const fieldDepartments = chartSectionsByField[fieldArea];
          const fieldLabel = fieldLabels[fieldArea] ?? fieldArea;
          const fieldFinancialData = fieldDepartments.flatMap((dept) =>
            dept.financialData.map((item) => ({
              ...item,
              departmentName: dept.name,
            })),
          );
          const fieldTimelineData = fieldDepartments.flatMap((dept) =>
            dept.timelineData.map((item) => ({
              ...item,
              departmentName: dept.name,
            })),
          );

          if (
            fieldFinancialData.length === 0 &&
            fieldTimelineData.length === 0
          ) {
            return null;
          }

          return (
            <PrintSection
              as="div"
              key={fieldArea}
              className={`report-field-section space-y-6 ${index === 0 ? "" : "print:break-before-page"}`}
            >
              <h3 className="report-field-heading text-base font-semibold">
                {fieldLabel}
              </h3>

              <ReportContractDurationTable data={fieldTimelineData} />

              {fieldFinancialData.length > 0 ? (
                <ReportAllContractFinancialChart
                  data={fieldFinancialData}
                  title={`${fieldLabel} Contract Financial Comparison`}
                />
              ) : null}

              {fieldTimelineData.length > 0 ? (
                <PrintSection
                  as="div"
                  className="report-chart-section print:break-before-page"
                >
                  <ReportAllContractTimelineChart
                    data={fieldTimelineData}
                    title={`${fieldLabel} Contract Timeline`}
                    description="Timeline grouped by department and contract number."
                  />
                </PrintSection>
              ) : null}

            </PrintSection>
          );
        })}
      </PrintSection>
    </main>
  );
}
