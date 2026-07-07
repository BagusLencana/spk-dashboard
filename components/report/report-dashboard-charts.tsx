"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import type { ReactNode } from "react";

import { DepartmentComparisonItem } from "@/lib/dashboard";
import { formatCurrencyChart } from "@/lib/format";

type Props = {
  data: DepartmentComparisonItem[];
};

const MIN_CHART_HEIGHT = 280;
const MAX_CHART_HEIGHT = 520;
const ROW_HEIGHT = 58;
const Y_AXIS_WIDTH = 90;

const CONTRACT_COLOR = "#818cf8";
const SPK_COLOR = "#10b981";
const REALIZATION_COLOR = "#f59e0b";
const CONTRACTS_COUNT_COLOR = "#3b82f6";
const GRID_COLOR = "#d1d5db";
const AXIS_COLOR = "#475569";

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="report-chart-card border border-gray-300 bg-white p-4">
      <div className="report-print-spacer" aria-hidden="true" />
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>

      {children}
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className="inline-block h-2 w-2 border border-gray-700"
        style={{ backgroundColor: color }}
      />
      <span style={{ color }}>{label}</span>
    </div>
  );
}

function ChartLegend({
  items,
}: {
  items: Array<{ color: string; label: string }>;
}) {
  return (
    <div
      className="report-chart-legend mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px]"
      style={{ marginTop: 0, marginBottom: 12 }}
    >
      {items.map((item) => (
        <LegendItem key={item.label} color={item.color} label={item.label} />
      ))}
    </div>
  );
}

export function ReportDashboardCharts({ data }: Props) {
  const chartHeight = Math.min(
    Math.max(data.length * ROW_HEIGHT, MIN_CHART_HEIGHT),
    MAX_CHART_HEIGHT,
  );
  const sortedData = [...data].sort((a, b) => {
    const fieldCompare = a.fieldArea.localeCompare(b.fieldArea);
    if (fieldCompare !== 0) return fieldCompare;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="grid grid-cols-1 gap-4 print-large-group">
      <ChartCard
        title="Operational Distribution by Department"
      >
        <ChartLegend
          items={[
            { color: CONTRACTS_COUNT_COLOR, label: "Contracts" },
            { color: SPK_COLOR, label: "SPK" },
          ]}
        />

        <div
          className="report-chart-body"
          style={{ height: chartHeight, marginTop: 10 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sortedData}
              layout="vertical"
              margin={{ top: 8, right: 40, left: 12, bottom: 8 }}
              barCategoryGap={22}
            >
              <CartesianGrid
                stroke={GRID_COLOR}
                strokeDasharray="3 3"
                horizontal={false}
              />
              <XAxis
                type="number"
                tickFormatter={formatNumber}
                tick={{ fill: AXIS_COLOR, fontSize: 10 }}
                axisLine={{ stroke: AXIS_COLOR }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={Y_AXIS_WIDTH}
                tick={{ fill: AXIS_COLOR, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Bar
                dataKey="totalContracts"
                name="Contracts"
                fill={CONTRACTS_COUNT_COLOR}
                barSize={8}
              >
                <LabelList
                  dataKey="totalContracts"
                  position="right"
                  fontSize={9}
                />
              </Bar>
              <Bar
                dataKey="totalSpk"
                name="SPK"
                fill={SPK_COLOR}
                barSize={8}
              >
                <LabelList dataKey="totalSpk" position="right" fontSize={9} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        title="Financial Distribution by Department"
      >
        <ChartLegend
          items={[
            { color: CONTRACT_COLOR, label: "Contract Value" },
            { color: SPK_COLOR, label: "SPK" },
            { color: REALIZATION_COLOR, label: "Realization" },
          ]}
        />

        <div
          className="report-chart-body"
          style={{ height: chartHeight, marginTop: 10 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sortedData}
              layout="vertical"
              margin={{ top: 8, right: 84, left: 12, bottom: 8 }}
              barCategoryGap={22}
            >
              <CartesianGrid
                stroke={GRID_COLOR}
                strokeDasharray="3 3"
                horizontal={false}
              />
              <XAxis
                type="number"
                tickFormatter={formatCurrencyChart}
                tick={{ fill: AXIS_COLOR, fontSize: 10 }}
                axisLine={{ stroke: AXIS_COLOR }}
                tickLine={false}
                domain={[0, (dataMax: number) => dataMax * 1.15]}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={Y_AXIS_WIDTH}
                tick={{ fill: AXIS_COLOR, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Bar
                dataKey="totalContractValue"
                name="Contract Value"
                fill={CONTRACT_COLOR}
                barSize={8}
              >
                <LabelList
                  dataKey="totalContractValue"
                  position="right"
                  fontSize={9}
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyChart(value) : ""
                  }
                />
              </Bar>
              <Bar
                dataKey="totalSpkValue"
                name="SPK Value"
                fill={SPK_COLOR}
                barSize={8}
              >
                <LabelList
                  dataKey="totalSpkValue"
                  position="right"
                  fontSize={9}
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyChart(value) : ""
                  }
                />
              </Bar>
              <Bar
                dataKey="totalRealization"
                name="Realization"
                fill={REALIZATION_COLOR}
                barSize={8}
              >
                <LabelList
                  dataKey="totalRealization"
                  position="right"
                  fontSize={9}
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyChart(value) : ""
                  }
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}
