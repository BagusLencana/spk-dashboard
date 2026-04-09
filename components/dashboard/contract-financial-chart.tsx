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
const CHART_MARGIN = { top: 8, right: 16, left: 16, bottom: 8 };
const CHART_Y_AXIS_WIDTH = 190;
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

function formatCurrencyFull(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function truncateLabel(text: string, maxLength = 34) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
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
      shortTitle?: string;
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
      className="w-[320px] max-w-[320px] rounded-md border p-3 shadow-md"
      style={{
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        color: tooltipText,
      }}
    >
      <div className="mb-3 border-b pb-2">
        <div className="text-sm font-semibold">
          {item.contractNo || "Contract"}
        </div>
        <div className="mt-1 text-xs leading-relaxed text-muted-foreground break-words whitespace-normal">
          {item.title}
        </div>
      </div>

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between gap-4">
          <span style={{ color: CONTRACT_COLOR }}>Contract Value</span>
          <span
            className="text-right break-words"
            style={{ color: CONTRACT_COLOR }}
          >
            {formatCurrencyFull(item.contractValue)}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span style={{ color: SPK_COLOR }}>SPK Value</span>
          <span className="text-right break-words" style={{ color: SPK_COLOR }}>
            {formatCurrencyFull(item.spkValue)}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span style={{ color: REALIZATION_COLOR }}>Realization</span>
          <span
            className="text-right break-words"
            style={{ color: REALIZATION_COLOR }}
          >
            {formatCurrencyFull(item.totalRealization)}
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
    <div className="flex h-[44px] flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-md border border-dashed px-4 py-2">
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

      <CardContent className="space-y-3">
        <FinancialLegend />

        <div style={{ height: CHART_HEIGHT }}>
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
                width={150}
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
