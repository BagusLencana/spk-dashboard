"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";

export type SpkFinancialChartItem = {
  id: string;
  noSpk: string;
  title: string;
  nilaiSpk: number;
  realisasi: number;
  remaining: number;
};
import { formatCurrencyChart, formatCurrencyShort } from "@/lib/format";

type SpkFinancialChartProps = {
  data: SpkFinancialChartItem[];
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: SpkFinancialChartItem;
  }>;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
};

const ROW_HEIGHT = 40;
const MIN_CHART_HEIGHT = 340;
const MAX_SCROLL_HEIGHT = 440;
const Y_AXIS_WIDTH = 130;
const REALIZATION_COLOR = "#22c55e";
const HEALTHY_REMAINING_COLOR = "#3b82f6";
const WATCHLIST_REMAINING_COLOR = "#f59e0b";
const NEGATIVE_REMAINING_COLOR = "#ef4444";

function truncateLabel(value: string, max = 22) {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}...`;
}

function getRemainingBarColor(item: SpkFinancialChartItem) {
  if (item.remaining < 0) return NEGATIVE_REMAINING_COLOR;
  if (item.nilaiSpk <= 0) return HEALTHY_REMAINING_COLOR;

  const usedRatio = item.realisasi / item.nilaiSpk;

  if (usedRatio >= 0.7) return WATCHLIST_REMAINING_COLOR;
  return HEALTHY_REMAINING_COLOR;
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border px-2 py-1">
      <span
        className="h-3 w-3 rounded-sm"
        style={{ backgroundColor: color }}
      />
      <span>{label}</span>
    </span>
  );
}

function CustomTooltip({
  active,
  payload,
  tooltipBg,
  tooltipBorder,
  tooltipText,
}: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload;
  if (!item) return null;

  const usedPercent =
    item.nilaiSpk > 0 ? (item.realisasi / item.nilaiSpk) * 100 : 0;

  return (
    <div
      className="w-[150px] sm:w-[180px] rounded-md border p-2 shadow-md"
      style={{
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        color: tooltipText,
      }}
    >
      <div className="mb-2 text-xs font-semibold break-words">{item.noSpk}</div>

      <div className="hidden sm:block mb-2 text-[11px] leading-relaxed text-muted-foreground break-words">
        {item.title}
      </div>

      <div className="space-y-1 text-xs">
        <div className="flex justify-between gap-2">
          <span>Value</span>
          <span className="text-right">
            {formatCurrencyShort(item.nilaiSpk)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span>Real</span>
          <span className="text-right">
            {formatCurrencyShort(item.realisasi)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span>Remain</span>
          <span className="text-right">
            {formatCurrencyShort(item.remaining)}
          </span>
        </div>

        <div className="mt-2 flex justify-between gap-2 border-t pt-2">
          <span>Used</span>
          <span className="text-right">{usedPercent.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

export function SpkFinancialChart({ data }: SpkFinancialChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const AXIS_COLOR = isDark ? "#d1d5db" : "#6b7280";
  const GRID_COLOR = isDark ? "#4b5563" : "#d1d5db";
  const TOOLTIP_BG = isDark ? "#111827" : "#ffffff";
  const TOOLTIP_BORDER = isDark ? "#374151" : "#d1d5db";
  const TOOLTIP_TEXT = isDark ? "#f9fafb" : "#111827";

  const chartData = useMemo(
    () =>
      data.map((item) => ({
        ...item,
        label: truncateLabel(item.noSpk, 22),
      })),
    [data],
  );

  const chartHeight = Math.max(MIN_CHART_HEIGHT, chartData.length * ROW_HEIGHT);

  if (chartData.length === 0) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        No SPK financial data available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="overflow-y-auto rounded-md border p-3"
        style={{ maxHeight: MAX_SCROLL_HEIGHT }}
      >
        <div style={{ height: chartHeight, minWidth: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              barCategoryGap={12}
              margin={{ top: 8, right: 12, left: 8, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={GRID_COLOR}
                horizontal={false}
              />
              <XAxis
                type="number"
                tickFormatter={formatCurrencyChart}
                stroke={AXIS_COLOR}
                tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={Y_AXIS_WIDTH}
                tickLine={false}
                axisLine={false}
                tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              />
              <Tooltip
                content={
                  <CustomTooltip
                    tooltipBg={TOOLTIP_BG}
                    tooltipBorder={TOOLTIP_BORDER}
                    tooltipText={TOOLTIP_TEXT}
                  />
                }
                cursor={{ fill: GRID_COLOR, opacity: 0.12 }}
                wrapperStyle={{ outline: "none", zIndex: 20 }}
                offset={12}
              />

              <Bar
                dataKey="realisasi"
                name="Realization"
                stackId="financial"
                fill={REALIZATION_COLOR}
                radius={[0, 0, 0, 0]}
                isAnimationActive={false}
              />

              <Bar
                dataKey="remaining"
                name="Remaining"
                stackId="financial"
                radius={[0, 0, 0, 0]}
                isAnimationActive={false}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={`remaining-${entry.id}`}
                    fill={getRemainingBarColor(entry)}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        <LegendItem color={REALIZATION_COLOR} label="Realization" />
        <LegendItem
          color={HEALTHY_REMAINING_COLOR}
          label="Healthy remaining"
        />
        <LegendItem
          color={WATCHLIST_REMAINING_COLOR}
          label="Watchlist remaining"
        />
        <LegendItem
          color={NEGATIVE_REMAINING_COLOR}
          label="Negative remaining"
        />
      </div>
    </div>
  );
}
