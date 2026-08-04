import { notFound } from "next/navigation";

import {
  getFieldDashboardOverview,
  getFieldDepartmentComparisonData,
  getFieldDepartmentDashboardSummaries,
  getDepartmentContractSummaryTableData,
  getDepartmentContractFinancialChartData,
  getDepartmentContractTimelineChartData,
} from "@/lib/dashboard";
import {
  ReportAllContractFinancialChart,
  ReportAllContractTimelineChart,
} from "@/components/report/report-all-contract-charts";
import { ReportDashboardCharts } from "@/components/report/report-dashboard-charts";
import { ReportContractDurationTable } from "@/components/report/report-contract-duration-table";
import { getDepartmentSpkAttentionTableData } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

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

type PageProps = {
  params: Promise<{
    field: string;
  }>;
};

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

function getIssueClasses(issue: string) {
  if (issue === "Delayed") {
    return "bg-red-100 text-red-700";
  }

  if (issue === "Exceeded Budget") {
    return "bg-rose-100 text-rose-700";
  }

  return "bg-orange-100 text-orange-700";
}

export default async function FieldReportPage({ params }: PageProps) {
  const { field } = await params;
  const selectedField = fieldMap[field as keyof typeof fieldMap];

  if (!selectedField) {
    notFound();
  }

  const [overview, comparisonData, departmentSummaries] = await Promise.all([
    getFieldDashboardOverview(selectedField.fieldArea),
    getFieldDepartmentComparisonData(selectedField.fieldArea),
    getFieldDepartmentDashboardSummaries(selectedField.fieldArea),
  ]);

  const departmentContracts = await Promise.all(
    departmentSummaries.map(async (dept) => ({
      name: dept.name,
      slug: dept.slug,
      contracts: await getDepartmentContractSummaryTableData(dept.slug),
    })),
  );

  const spkAttentionData = await Promise.all(
    departmentSummaries.map(async (dept) => ({
      name: dept.name,
      data: await getDepartmentSpkAttentionTableData(dept.slug),
    })),
  );

  const departmentChartSections = await Promise.all(
    departmentSummaries.map(async (dept) => ({
      name: dept.name,
      slug: dept.slug,
      financialData: await getDepartmentContractFinancialChartData(dept.slug),
      timelineData: await getDepartmentContractTimelineChartData(dept.slug),
    })),
  );

  const allContractFinancialData = departmentChartSections.flatMap((dept) =>
    dept.financialData.map((item) => ({
      ...item,
      departmentName: dept.name,
    })),
  );

  const allContractTimelineData = departmentChartSections.flatMap((dept) =>
    dept.timelineData.map((item) => ({
      ...item,
      departmentName: dept.name,
    })),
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
    <main className="mx-auto min-h-screen w-[794px] bg-white px-10 py-8 text-black">
      <section className="mb-5 border-b pb-4">
        <h1 className="text-2xl font-bold">Contract-SPK Monitoring Report</h1>

        <p className="mt-1 text-sm text-gray-600">
          Report overview for {selectedField.label}, including departments,
          contracts, and SPK performance.
        </p>

        <p className="mt-3 text-xs text-gray-500">Printed date: {printedAt}</p>
      </section>

      <section>
        <h2 className="text-lg font-semibold">
          {selectedField.label} Dashboard Overview
        </h2>

        <p className="mb-4 text-sm text-gray-600">
          Portfolio summary filtered for {selectedField.label}.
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
          department under {selectedField.label}.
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
          Operational and financial distribution across departments under{" "}
          {selectedField.label}.
        </p>

        <ReportDashboardCharts data={comparisonData} />
      </section>
      <section className="mt-6 print:break-before-page">
        {departmentContracts.map((dept) => (
          <div key={dept.slug} className="mb-6 recharts-wrapper">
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
      </section>
      <section className="mt-6 print:break-before-page">
        <h2 className="text-lg font-semibold">All Contract Charts</h2>

        <p className="mb-4 text-sm text-gray-600">
          Combined financial and timeline comparison for contracts under{" "}
          {selectedField.label}, grouped by department.
        </p>

        <div className="space-y-6">
          <ReportContractDurationTable data={allContractTimelineData} />

          <ReportAllContractFinancialChart data={allContractFinancialData} />

          <div className="print:break-before-page">
            <ReportAllContractTimelineChart data={allContractTimelineData} />
          </div>
        </div>
      </section>
      <section className="mt-6 print:break-before-page">
        <h2 className="text-lg font-semibold">SPK Need Attention</h2>

        <p className="mb-4 text-sm text-gray-600">
          Delayed, low-progress, or low-realization SPKs that require follow-up.
        </p>

        {spkAttentionData.map((dept) =>
          dept.data.length === 0 ? null : (
            <div key={dept.name} className="mb-6">
              <h3 className="mb-2 text-base font-semibold">{dept.name}</h3>

              <table className="w-full border-collapse text-[11px]">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-2 text-left">SPK No</th>
                    <th className="border p-2 text-left">Title</th>
                    <th className="border p-2 text-right">Issue</th>
                  </tr>
                </thead>

                <tbody>
                  {dept.data.map((spk) => (
                    <tr key={spk.spkId}>
                      <td className="border p-2">{spk.noSpk}</td>
                      <td className="border p-2">{spk.judulSpk}</td>
                      <td className="border p-2 text-right">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${getIssueClasses(
                            spk.issue,
                          )}`}
                        >
                          {spk.issue}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ),
        )}
      </section>
    </main>
  );
}
