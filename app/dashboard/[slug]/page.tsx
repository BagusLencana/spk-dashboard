import Link from "next/link";
import { Printer } from "lucide-react";

import { DepartmentDetailCards } from "@/components/dashboard/department-detail-cards";
import { ContractStatusStackedChart } from "@/components/dashboard/contract-status-stacked-chart";
import { ContractFinancialChart } from "@/components/dashboard/contract-financial-chart";
import { ContractTimelineChart } from "@/components/dashboard/contract-timeline-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getDepartmentContractFinancialChartData,
  getDepartmentContractStatusChartData,
  getDepartmentDetailSummary,
  getDepartmentContractTimelineChartData,
  getDepartmentContractSummaryTableData,
  getDepartmentSpkAttentionTableData,
} from "@/lib/dashboard";
import { ContractSummaryTable } from "@/components/dashboard/contract-summary-table";
import { SpkAttentionTable } from "@/components/dashboard/spk-attention-table";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function DepartmentDashboardPage({ params }: PageProps) {
  const { slug } = await params;

  const [
    summary,
    contractStatusData,
    contractFinancialData,
    contractTimelineData,
    contractSummaryData,
    spkAttentionData,
  ] = await Promise.all([
    getDepartmentDetailSummary(slug),
    getDepartmentContractStatusChartData(slug),
    getDepartmentContractFinancialChartData(slug),
    getDepartmentContractTimelineChartData(slug),
    getDepartmentContractSummaryTableData(slug),
    getDepartmentSpkAttentionTableData(slug),
  ]);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="text-sm text-muted-foreground">
          <Link
            href="/dashboard"
            className="transition-colors hover:text-foreground hover:underline"
          >
            Dashboard
          </Link>
          <span className="mx-2">/</span>
          <span>{summary.name}</span>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Department Dashboard
              </p>
              <h1 className="text-3xl font-bold tracking-tight">
                {summary.name} Monitoring Dashboard
              </h1>
            </div>

            <p className="max-w-3xl text-sm text-muted-foreground">
              Detailed monitoring of contract performance, SPK status
              distribution, and financial realization for the {summary.name}{" "}
              department.
            </p>
          </div>

          <Link
            href={`/report/${slug}`}
            target="_blank"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </Link>
        </div>
      </section>

      <DepartmentDetailCards summary={summary} />

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">
            Contract Performance Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Status and financial comparison for contracts under {summary.name}.
          </p>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <ContractStatusStackedChart data={contractStatusData} />
          <ContractFinancialChart data={contractFinancialData} />
          <ContractTimelineChart data={contractTimelineData} />
        </div>
      </section>

      <section className="grid gap-4">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle>Contract Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <ContractSummaryTable data={contractSummaryData} slug={slug} />
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle>SPK Need Attention</CardTitle>
            <p className="text-sm text-muted-foreground">
              Delayed, low-progress, or low-realization SPKs that may need
              follow-up.
            </p>
          </CardHeader>
          <CardContent>
            <SpkAttentionTable data={spkAttentionData} />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
