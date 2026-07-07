"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";
import type { LabelProps } from "recharts";

import {
  ContractFinancialChartItem,
  ContractTimelineChartItem,
} from "@/lib/dashboard";
import { formatCurrencyChart } from "@/lib/format";

type FinancialItem = ContractFinancialChartItem & {
  departmentName: string;
};

type TimelineItem = ContractTimelineChartItem & {
  departmentName: string;
};

const MIN_CHART_HEIGHT = 280;
const MAX_CHART_HEIGHT = 760;
const ROW_HEIGHT = 30;
const Y_AXIS_WIDTH = 150;

const CONTRACT_COLOR = "#818cf8";
const SPK_COLOR = "#10b981";
const REALIZATION_COLOR = "#f59e0b";
const TIMELINE_COLOR = "#64748b";

function formatDate(value: Date | string | number | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
  }).format(new Date(value));
}

function sortByDepartmentAndContract<
  T extends { departmentName: string; contractNo: string },
>(data: T[]) {
  return [...data].sort((a, b) => {
    const deptCompare = a.departmentName.localeCompare(b.departmentName);
    if (deptCompare !== 0) return deptCompare;

    return a.contractNo.localeCompare(b.contractNo);
  });
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium">
      <svg
        aria-hidden="true"
        className="h-2.5 w-2.5"
        viewBox="0 0 10 10"
      >
        <rect
          x="0.5"
          y="0.5"
          width="9"
          height="9"
          fill={color}
          stroke="#374151"
        />
      </svg>
      {label}
    </span>
  );
}

function toChartNumber(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  return 0;
}

function getChartHeight(itemCount: number) {
  return Math.min(
    Math.max(itemCount * ROW_HEIGHT, MIN_CHART_HEIGHT),
    MAX_CHART_HEIGHT,
  );
}

function CurrencyLabel(props: LabelProps) {
  const x = toChartNumber(props.x);
  const y = toChartNumber(props.y);
  const width = toChartNumber(props.width);
  const height = toChartNumber(props.height);
  const value = toChartNumber(props.value);

  return (
    <text
      x={x + width + 6}
      y={y + height / 2}
      fontSize={9}
      fill={value === 0 ? "#9ca3af" : "#374151"}
      dominantBaseline="middle"
    >
      {value === 0 ? "Rp 0" : formatCurrencyChart(value)}
    </text>
  );
}

export function ReportAllContractFinancialChart({
  data,
  title = "All Contract Financial Comparison",
}: {
  data: FinancialItem[];
  title?: string;
}) {
  const sortedData = sortByDepartmentAndContract(data);
  const chartHeight = getChartHeight(sortedData.length);

  const chartData = sortedData.map((item) => ({
    ...item,
    displayLabel: `${item.departmentName} - ${item.contractNo}`,

    contractValueDisplay: item.contractValue === 0 ? 1 : item.contractValue,
    spkValueDisplay: item.spkValue === 0 ? 1 : item.spkValue,
    totalRealizationDisplay:
      item.totalRealization === 0 ? 1 : item.totalRealization,
  }));

  return (
    <div className="report-chart-card border p-3">
      <div className="report-print-spacer" aria-hidden="true" />
      <div className="mb-2 flex items-start justify-between gap-4">
        <h3 className="text-sm font-semibold">{title}</h3>

        <div
          className="report-chart-legend flex items-center gap-4 text-[11px]"
          style={{ marginTop: 8, marginBottom: 10 }}
        >
          <LegendItem color={CONTRACT_COLOR} label="Contract" />
          <LegendItem color={SPK_COLOR} label="SPK" />
          <LegendItem color={REALIZATION_COLOR} label="Realization" />
        </div>
      </div>

      <div
        className="report-chart-body"
        style={{ height: chartHeight, marginTop: 10 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 8, right: 70, left: 8, bottom: 8 }}
            barCategoryGap={14}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />

            <XAxis
              type="number"
              tickFormatter={formatCurrencyChart}
              tick={{ fontSize: 10 }}
            />

            <YAxis
              type="category"
              dataKey="displayLabel"
              width={Y_AXIS_WIDTH}
              tick={{ fontSize: 10 }}
            />

            <Bar
              dataKey="contractValueDisplay"
              fill={CONTRACT_COLOR}
              barSize={10}
            >
              <LabelList dataKey="contractValue" content={CurrencyLabel} />
            </Bar>

            <Bar dataKey="spkValueDisplay" fill={SPK_COLOR} barSize={10}>
              <LabelList dataKey="spkValue" content={CurrencyLabel} />
            </Bar>

            <Bar
              dataKey="totalRealizationDisplay"
              fill={REALIZATION_COLOR}
              barSize={10}
            >
              <LabelList dataKey="totalRealization" content={CurrencyLabel} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ReportAllContractTimelineChart({
  data,
  title = "All Contract Timeline",
  description = "Timeline grouped by department and contract number.",
}: {
  data: TimelineItem[];
  title?: string;
  description?: string;
}) {
  const sortedData = sortByDepartmentAndContract(data);
  const chartHeight = getChartHeight(sortedData.length);

  const chartData = sortedData.map((item) => {
    const start = item.startDate ? new Date(item.startDate).getTime() : 0;
    const end = item.endDate ? new Date(item.endDate).getTime() : start;

    return {
      ...item,
      displayLabel: `${item.departmentName} - ${item.contractNo}`,
      range: [start, end],
    };
  });
  const minStart = Math.min(...chartData.map((item) => item.range[0]));
  const maxEnd = Math.max(...chartData.map((item) => item.range[1]));

  const DAY = 24 * 60 * 60 * 1000;
  const xDomain: [number, number] = [minStart - 240 * DAY, maxEnd + 120 * DAY];

  return (
    <div className="report-chart-card border p-3">
      <div className="report-print-spacer" aria-hidden="true" />
      <div className="mb-2 flex items-start justify-between gap-4">
        <h3 className="text-sm font-semibold">{title}</h3>

        <div
          className="report-chart-legend flex items-center gap-4 text-[11px] text-gray-700"
          style={{ marginTop: 8, marginBottom: 10 }}
        >
          <LegendItem color={TIMELINE_COLOR} label="Contract Period" />
        </div>
      </div>

      <p className="mb-2 text-[11px] text-gray-600">{description}</p>

      <div
        className="report-chart-body"
        style={{ height: chartHeight, marginTop: 10 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 20, right: 90, left: 8, bottom: 8 }}
            barCategoryGap={14}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />

            <XAxis
              type="number"
              domain={xDomain}
              tickFormatter={(value) => formatDate(value)}
              tick={{ fontSize: 10 }}
            />

            <YAxis
              type="category"
              dataKey="displayLabel"
              width={Y_AXIS_WIDTH}
              tick={{ fontSize: 10 }}
            />

            <Bar dataKey="range" fill={TIMELINE_COLOR} barSize={10}>
              {chartData.map((item) => (
                <Cell key={item.contractId} fill={TIMELINE_COLOR} />
              ))}

              <LabelList
                dataKey="startDate"
                content={({ x, y, height, value }) => {
                  const labelX = Number(x ?? 0) - 8;
                  const labelY = Number(y ?? 0) + Number(height ?? 0) / 2;

                  return (
                    <text
                      x={labelX}
                      y={labelY}
                      fontSize={9}
                      fill="#475569"
                      textAnchor="end"
                      dominantBaseline="middle"
                    >
                      {formatDate(value as Date | string | null)}
                    </text>
                  );
                }}
              />
              <ReferenceLine
                x={new Date().getTime()}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{
                  value: "Today",
                  position: "top",
                  fill: "#ef4444",
                  fontSize: 10,
                }}
              />

              <LabelList
                dataKey="endDate"
                content={({ x, y, width, height, value }) => {
                  const labelX = Number(x ?? 0) + Number(width ?? 0) + 8;
                  const labelY = Number(y ?? 0) + Number(height ?? 0) / 2;

                  return (
                    <text
                      x={labelX}
                      y={labelY}
                      fontSize={9}
                      fill="#475569"
                      dominantBaseline="middle"
                    >
                      {formatDate(value as Date | string | null)}
                    </text>
                  );
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
