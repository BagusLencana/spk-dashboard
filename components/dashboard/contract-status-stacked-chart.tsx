"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContractStatusChartItem } from "@/lib/dashboard";

type ContractStatusStackedChartProps = {
  data: ContractStatusChartItem[];
};

const CHART_HEIGHT = 380;
const CHART_MARGIN = { top: 8, right: 16, left: 16, bottom: 8 };
const CHART_Y_AXIS_WIDTH = 190;
const CHART_CATEGORY_GAP = 18;

const ON_TIME_COLOR = "#10b981";
const DELAYED_COLOR = "#ef4444";
const COMPLETED_COLOR = "#3b82f6";

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function truncateLabel(text: string, maxLength = 34) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

type CustomStatusTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: ContractStatusChartItem & {
      shortTitle?: string;
      contractNo?: string;
    };
  }>;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
};

function CustomStatusTooltip({
  active,
  payload,
  tooltipBg,
  tooltipBorder,
  tooltipText,
}: CustomStatusTooltipProps) {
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
          <span style={{ color: ON_TIME_COLOR }}>On-Time</span>
          <span style={{ color: ON_TIME_COLOR }}>
            {formatNumber(item.onTimeSpk)}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span style={{ color: DELAYED_COLOR }}>Delayed</span>
          <span style={{ color: DELAYED_COLOR }}>
            {formatNumber(item.delayedSpk)}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span style={{ color: COMPLETED_COLOR }}>Completed</span>
          <span style={{ color: COMPLETED_COLOR }}>
            {formatNumber(item.completedSpk)}
          </span>
        </div>

        <div className="mt-2 flex justify-between gap-4 border-t pt-2">
          <span>Total SPK</span>
          <span>{formatNumber(item.totalSpk)}</span>
        </div>
      </div>
    </div>
  );
}

function StatusLegend() {
  const items = [
    { label: "Completed", color: COMPLETED_COLOR },
    { label: "Delayed", color: DELAYED_COLOR },
    { label: "On-Time", color: ON_TIME_COLOR },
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

export function ContractStatusStackedChart({
  data,
}: ContractStatusStackedChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const AXIS_COLOR = isDark ? "#d1d5db" : "#6b7280";
  const GRID_COLOR = isDark ? "#4b5563" : "#d1d5db";
  const TOOLTIP_BG = isDark ? "#111827" : "#ffffff";
  const TOOLTIP_BORDER = isDark ? "#374151" : "#d1d5db";
  const TOOLTIP_TEXT = isDark ? "#f9fafb" : "#111827";

  const chartData = data.map((item) => ({
    ...item,
    label: item.contractNo,
  }));

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader>
        <CardTitle>Contract SPK Status Distribution</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <StatusLegend />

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
                allowDecimals={false}
                tickFormatter={(value) => Math.round(value).toString()}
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
                  <CustomStatusTooltip
                    tooltipBg={TOOLTIP_BG}
                    tooltipBorder={TOOLTIP_BORDER}
                    tooltipText={TOOLTIP_TEXT}
                  />
                }
                cursor={{ fill: GRID_COLOR, opacity: 0.2 }}
              />

              <Bar
                dataKey="onTimeSpk"
                name="On-Time"
                stackId="spk"
                fill={ON_TIME_COLOR}
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="delayedSpk"
                name="Delayed"
                stackId="spk"
                fill={DELAYED_COLOR}
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="completedSpk"
                name="Completed"
                stackId="spk"
                fill={COMPLETED_COLOR}
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
