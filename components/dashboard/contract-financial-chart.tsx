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
import type { ContractFinancialChartItem } from "@/lib/dashboard";

type ContractFinancialChartProps = {
  data: ContractFinancialChartItem[];
};

const CHART_HEIGHT = 380;
const CHART_MARGIN = { top: 8, right: 8, left: 4, bottom: 8 };
const CHART_CATEGORY_GAP = 18;

const CONTRACT_COLOR = "#818cf8";
const SPK_COLOR = "#10b981";
const REALIZATION_COLOR = "#f59e0b";

function formatCurrencyCompact(value: number) {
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

type NestedFinancialBarProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: ContractFinancialChartItem;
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
    payload.contractValue > 0
      ? (payload.spkValue / payload.contractValue) * width
      : 0;

  const realizationWidth =
    payload.contractValue > 0
      ? (payload.totalRealization / payload.contractValue) * width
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

type CustomFinancialTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: ContractFinancialChartItem & {
      contractNo?: string;
    };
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
      className="w-[148px] sm:w-[172px] rounded-md border p-2 shadow-md"
      style={{
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        color: tooltipText,
      }}
    >
      <div className="mb-2 text-xs font-semibold">
        {item.contractNo || "Contract"}
      </div>

      <div className="hidden sm:block mb-2 text-[11px] leading-relaxed text-muted-foreground break-words">
        {item.title}
      </div>

      <div className="space-y-1 text-xs">
        <div className="flex justify-between gap-2">
          <span style={{ color: CONTRACT_COLOR }}>Contract</span>
          <span style={{ color: CONTRACT_COLOR }}>
            {formatCurrencyTooltip(item.contractValue)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span style={{ color: SPK_COLOR }}>SPK</span>
          <span style={{ color: SPK_COLOR }}>
            {formatCurrencyTooltip(item.spkValue)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span style={{ color: REALIZATION_COLOR }}>Real</span>
          <span style={{ color: REALIZATION_COLOR }}>
            {formatCurrencyTooltip(item.totalRealization)}
          </span>
        </div>
      </div>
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
    <div className="flex min-h-[44px] flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-md border border-dashed px-4 py-2">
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

export function ContractFinancialChart({ data }: ContractFinancialChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const AXIS_COLOR = isDark ? "#d1d5db" : "#6b7280";
  const GRID_COLOR = isDark ? "#4b5563" : "#d1d5db";
  const TOOLTIP_BG = isDark ? "#111827" : "#ffffff";
  const TOOLTIP_BORDER = isDark ? "#374151" : "#d1d5db";
  const TOOLTIP_TEXT = isDark ? "#f9fafb" : "#111827";
  const TRACK_COLOR = isDark ? "#374151" : "#e5e7eb";

  const chartData = data.map((item) => ({
    ...item,
    label: item.contractNo,
  }));

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader>
        <CardTitle>Contract Financial Comparison</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 overflow-visible">
        <FinancialLegend />

        <div style={{ height: CHART_HEIGHT, overflow: "visible" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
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
                tickFormatter={formatCurrencyCompact}
                stroke={AXIS_COLOR}
                tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={92}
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
              />
              <Bar
                dataKey="contractValue"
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
  );
}
