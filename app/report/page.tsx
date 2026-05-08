import {
  getDashboardOverview,
  getDepartmentComparisonData,
  getDepartmentDashboardSummaries,
  getDepartmentContractSummaryTableData,
  getDepartmentContractFinancialChartData,
  getDepartmentContractTimelineChartData,
} from "@/lib/dashboard";
import {
  ReportAllContractFinancialChart,
  ReportAllContractTimelineChart,
} from "@/components/report/report-all-contract-charts";

import { ReportDashboardCharts } from "@/components/report/report-dashboard-charts";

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

  return (
    <main className="mx-auto w-[794px] min-h-screen bg-white px-10 py-8 text-black ">
      <section className="mb-5 border-b pb-4">
        <h1 className="text-2xl font-bold">Contract-SPK Monitoring Report</h1>

        <p className="mt-1 text-sm text-gray-600">
          Dashboard overview across all departments, contracts, and SPK
          performance.
        </p>

        <p className="mt-3 text-xs text-gray-500">Printed date: {printedAt}</p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Dashboard Overview</h2>

        <p className="mb-4 text-sm text-gray-600">
          General portfolio summary from the main dashboard.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div className="border p-4">
            <h3 className="mb-3 font-semibold">Portfolio Overview</h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between border-b pb-1">
                <span>Departments</span>
                <strong>
                  {overview.totalDepartments.toLocaleString("id-ID")}
                </strong>
              </div>

              <div className="flex justify-between border-b pb-1">
                <span>Contracts</span>
                <strong>
                  {overview.totalContracts.toLocaleString("id-ID")}
                </strong>
              </div>

              <div className="flex justify-between">
                <span>Total SPK</span>
                <strong>{overview.totalSpk.toLocaleString("id-ID")}</strong>
              </div>
            </div>
          </div>

          <div className="border p-4">
            <h3 className="mb-3 font-semibold">Contract Value</h3>

            <div className="flex justify-between gap-4 text-sm">
              <span>Total Contract Value</span>
              <strong>{formatCurrency(overview.totalContractValue)}</strong>
            </div>
          </div>

          <div className="border p-4">
            <h3 className="mb-3 font-semibold">SPK Overview</h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-4 border-b pb-1">
                <span>Total SPK Value</span>
                <strong>{formatCurrency(overview.totalSpkValue)}</strong>
              </div>

              <div className="flex justify-between gap-4 border-b pb-1">
                <span>SPK vs Contract</span>
                <strong>{formatPercent(overview.spkToContractPercent)}</strong>
              </div>

              <div className="flex justify-between gap-4">
                <span>Remaining Allocation</span>
                <strong>
                  {formatCurrency(overview.remainingContractAllocation)}
                </strong>
              </div>
            </div>
          </div>

          <div className="border p-4">
            <h3 className="mb-3 font-semibold">Realization Overview</h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-4 border-b pb-1">
                <span>Total Realization</span>
                <strong>{formatCurrency(overview.totalRealization)}</strong>
              </div>

              <div className="flex justify-between gap-4 border-b pb-1">
                <span>vs Contract Value</span>
                <strong>
                  {formatPercent(overview.contractRealizationPercent)}
                </strong>
              </div>

              <div className="flex justify-between gap-4">
                <span>vs SPK Value</span>
                <strong>{formatPercent(overview.spkRealizationPercent)}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mt-6">
        <h2 className="text-lg font-semibold">Department Monitoring Summary</h2>

        <p className="mb-4 text-sm text-gray-600">
          Overview of contract count, SPK status, and value realization for each
          department.
        </p>

        <table className="w-full border-collapse text-[11px]">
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
            </tr>
          </thead>

          <tbody>
            {departmentSummaries.map((item) => (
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
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="mt-6 print:break-before-page">
        <h2 className="text-lg font-semibold">Dashboard Charts</h2>

        <p className="mb-4 text-sm text-gray-600">
          Operational and financial distribution across departments.
        </p>

        <ReportDashboardCharts data={comparisonData} />
      </section>
      {departmentContracts.map((dept) => (
        <div key={dept.slug} className="mb-6">
          <h3 className="mb-2 text-base font-semibold">{dept.name}</h3>

          <table className="w-full border-collapse text-[11px]">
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

                    <td className="border p-2 text-right">{c.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ))}
      <section className="mt-6 print:break-before-page">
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
            <div
              key={fieldArea}
              className={`space-y-6 ${index === 0 ? "" : "print:break-before-page"}`}
            >
              <h3 className="text-base font-semibold">{fieldLabel}</h3>

              {fieldFinancialData.length > 0 ? (
                <ReportAllContractFinancialChart
                  data={fieldFinancialData}
                  title={`${fieldLabel} Contract Financial Comparison`}
                />
              ) : null}

              {fieldTimelineData.length > 0 ? (
                <div className="print:break-before-page">
                  <ReportAllContractTimelineChart
                    data={fieldTimelineData}
                    title={`${fieldLabel} Contract Timeline`}
                    description="Timeline grouped by department and contract number."
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </section>
    </main>
  );
}
