"use client";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "next-themes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DepartmentComparisonItem } from "@/lib/dashboard";

type DepartmentComparisonChartsProps = {
  data: DepartmentComparisonItem[];
};

const CHART_HEIGHT = 360;
const CHART_MARGIN = { top: 8, right: 16, left: 16, bottom: 8 };
const CHART_Y_AXIS_WIDTH = 100;
const CHART_CATEGORY_GAP = 14;
const OPERATIONAL_BAR_SIZE = 10;

const CONTRACT_COLOR = "#818cf8";
const SPK_COLOR = "#10b981";
const REALIZATION_COLOR = "#f59e0b";
const CONTRACTS_COUNT_COLOR = "#3b82f6";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatCurrencyTooltip(value: number) {
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1)} B`;
  }

  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} M`;
  }

  return `Rp ${value.toLocaleString("id-ID")}`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

type NestedFinancialBarProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: DepartmentComparisonItem;
  trackColor: string;
};

function NestedFinancialBar({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  payload,
  trackColor,
}: NestedFinancialBarProps) {
  if (!payload) return null;

  const outerHeight = 10;
  const middleHeight = 6;
  const innerHeight = 3;

  const outerY = y + (height - outerHeight) / 2;
  const middleY = y + (height - middleHeight) / 2;
  const innerY = y + (height - innerHeight) / 2;

  const contractWidth = width;

  const spkWidth =
    payload.totalContractValue > 0
      ? (payload.totalSpkValue / payload.totalContractValue) * width
      : 0;

  const realizationWidth =
    payload.totalContractValue > 0
      ? (payload.totalRealization / payload.totalContractValue) * width
      : 0;

  return (
    <g>
      <rect
        x={x}
        y={outerY}
        width={width}
        height={outerHeight}
        rx={5}
        ry={5}
        fill={trackColor}
      />

      <rect
        x={x}
        y={outerY}
        width={contractWidth}
        height={outerHeight}
        rx={5}
        ry={5}
        fill={CONTRACT_COLOR}
      />

      <rect
        x={x}
        y={middleY}
        width={spkWidth}
        height={middleHeight}
        rx={4}
        ry={4}
        fill={SPK_COLOR}
      />

      <rect
        x={x}
        y={innerY}
        width={realizationWidth}
        height={innerHeight}
        rx={3}
        ry={3}
        fill={REALIZATION_COLOR}
      />
    </g>
  );
}

type CustomOperationalTooltipProps = {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
};

function CustomOperationalTooltip({
  active,
  payload,
  label,
  tooltipBg,
  tooltipBorder,
  tooltipText,
}: CustomOperationalTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className="w-[150px] max-w-[calc(100vw-48px)] rounded-md border p-2.5 shadow-md sm:w-[180px]"
      style={{
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        color: tooltipText,
      }}
    >
      <div className="mb-2 text-xs font-semibold">{label}</div>

      <div className="space-y-2 text-xs">
        {payload.map((entry) => (
          <div key={entry.name}>
            <div style={{ color: entry.color }}>{entry.name}</div>
            <div className="font-medium" style={{ color: entry.color }}>
              {formatNumber(entry.value)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type CustomFinancialTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: DepartmentComparisonItem;
  }>;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
};

function CustomFinancialTooltip({
  active,
  payload,
  tooltipBg,
  tooltipBorder,
  tooltipText,
}: CustomFinancialTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const item = payload[0].payload;

  return (
    <div
      className="w-[170px] max-w-[calc(100vw-48px)] rounded-md border p-2.5 shadow-md sm:w-[240px]"
      style={{
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        color: tooltipText,
      }}
    >
      <div className="mb-2 text-xs font-semibold">{item.name}</div>

      <div className="space-y-2 text-xs">
        <div>
          <div style={{ color: CONTRACT_COLOR }}>Contract Value</div>
          <div
            className="break-words font-medium"
            style={{ color: CONTRACT_COLOR }}
          >
            {formatCurrencyTooltip(item.totalContractValue)}
          </div>
        </div>

        <div>
          <div style={{ color: SPK_COLOR }}>SPK Value</div>
          <div className="break-words font-medium" style={{ color: SPK_COLOR }}>
            {formatCurrencyTooltip(item.totalSpkValue)}
          </div>
        </div>

        <div>
          <div style={{ color: REALIZATION_COLOR }}>Realization</div>
          <div
            className="break-words font-medium"
            style={{ color: REALIZATION_COLOR }}
          >
            {formatCurrencyTooltip(item.totalRealization)}
          </div>
        </div>
      </div>
    </div>
  );
}

function OperationalLegend() {
  const items = [
    { label: "Contracts", color: CONTRACTS_COUNT_COLOR },
    { label: "SPK", color: SPK_COLOR },
  ];

  return (
    <div
      className="flex min-h-[44px] flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-md border border-dashed px-4 py-2"
      aria-label="Operational legend"
    >
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-sm"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-sm font-medium">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

function FinancialLegend() {
  const items = [
    { label: "Contract Value", color: CONTRACT_COLOR },
    { label: "SPK Value", color: SPK_COLOR },
    { label: "Realization", color: REALIZATION_COLOR },
  ];

  return (
    <div
      className="flex min-h-[44px] flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-md border border-dashed px-4 py-2"
      aria-label="Financial legend"
    >
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-sm"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-sm font-medium">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function DepartmentComparisonCharts({
  data,
}: DepartmentComparisonChartsProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const AXIS_COLOR = isDark ? "#d1d5db" : "#6b7280";
  const GRID_COLOR = isDark ? "#4b5563" : "#d1d5db";
  const TOOLTIP_BG = isDark ? "#111827" : "#ffffff";
  const TOOLTIP_BORDER = isDark ? "#374151" : "#d1d5db";
  const TOOLTIP_TEXT = isDark ? "#f9fafb" : "#111827";
  const TRACK_COLOR = isDark ? "#374151" : "#e5e7eb";

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle>Operational Distribution by Department</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 overflow-visible">
          <OperationalLegend />

          <div style={{ height: CHART_HEIGHT, overflow: "visible" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={CHART_MARGIN}
                barCategoryGap={CHART_CATEGORY_GAP}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={GRID_COLOR}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tickFormatter={formatNumber}
                  stroke={AXIS_COLOR}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={CHART_Y_AXIS_WIDTH}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                />
                <Tooltip
                  content={
                    <CustomOperationalTooltip
                      tooltipBg={TOOLTIP_BG}
                      tooltipBorder={TOOLTIP_BORDER}
                      tooltipText={TOOLTIP_TEXT}
                    />
                  }
                  cursor={{ fill: GRID_COLOR, opacity: 0.2 }}
                  allowEscapeViewBox={{ x: true, y: true }}
                  wrapperStyle={{ zIndex: 50 }}
                />
                <Bar
                  dataKey="totalContracts"
                  name="Contracts"
                  fill={CONTRACTS_COUNT_COLOR}
                  barSize={OPERATIONAL_BAR_SIZE}
                  radius={[0, 4, 4, 0]}
                />
                <Bar
                  dataKey="totalSpk"
                  name="SPK"
                  fill={SPK_COLOR}
                  barSize={OPERATIONAL_BAR_SIZE}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle>Financial Distribution by Department</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 overflow-visible">
          <FinancialLegend />

          <div style={{ height: CHART_HEIGHT, overflow: "visible" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={CHART_MARGIN}
                barCategoryGap={CHART_CATEGORY_GAP}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={GRID_COLOR}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tickFormatter={formatCurrency}
                  stroke={AXIS_COLOR}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={CHART_Y_AXIS_WIDTH}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                />
                <Tooltip
                  content={
                    <CustomFinancialTooltip
                      tooltipBg={TOOLTIP_BG}
                      tooltipBorder={TOOLTIP_BORDER}
                      tooltipText={TOOLTIP_TEXT}
                    />
                  }
                  cursor={{ fill: GRID_COLOR, opacity: 0.2 }}
                  allowEscapeViewBox={{ x: true, y: true }}
                  wrapperStyle={{ zIndex: 50 }}
                />
                <Bar
                  dataKey="totalContractValue"
                  shape={(props: any) => (
                    <NestedFinancialBar {...props} trackColor={TRACK_COLOR} />
                  )}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
