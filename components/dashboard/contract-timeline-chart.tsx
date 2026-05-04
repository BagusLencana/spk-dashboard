"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContractTimelineChartItem } from "@/lib/dashboard";

type ContractTimelineChartProps = {
  data: ContractTimelineChartItem[];
};

const CHART_HEIGHT = 380;
const PERIOD_COLOR = "#3b82f6";
const TARGET_COLOR = "#f59e0b";

function formatDate(value: number | Date | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getTime(value: Date | null) {
  return value ? new Date(value).getTime() : null;
}
function ContractPeriodBar(props: any) {
  const { x, y, width, height, payload } = props;

  const barHeight = 14;
  const barY = y + (height - barHeight) / 2;

  const start = payload.start;
  const end = payload.end;
  const target = payload.targetCompletion;

  let markerX: number | null = null;

  if (start && end && target && end > start) {
    const ratio = (target - start) / (end - start);
    markerX = x + width * ratio;
  }

  return (
    <g>
      <rect
        x={x}
        y={barY}
        width={width}
        height={barHeight}
        rx={7}
        ry={7}
        fill={PERIOD_COLOR}
      />

      {markerX !== null ? (
        <rect
          x={markerX - 2}
          y={barY - 5}
          width={4}
          height={barHeight + 10}
          rx={2}
          ry={2}
          fill={TARGET_COLOR}
        />
      ) : null}
    </g>
  );
}

function TimelineLegend() {
  return (
    <div className="flex min-h-[44px] flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-md border border-dashed px-4 py-2">
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-3 w-3 rounded-sm"
          style={{ backgroundColor: PERIOD_COLOR }}
        />
        <span className="text-sm font-medium">Contract Period</span>
      </div>

      <div className="flex items-center gap-2">
        <span
          className="inline-block h-3 w-3 rounded-sm"
          style={{ backgroundColor: TARGET_COLOR }}
        />
        <span className="text-sm font-medium">Target Completion</span>
      </div>
    </div>
  );
}

function CustomTooltip({
  active,
  payload,
  tooltipBg,
  tooltipBorder,
  tooltipText,
}: any) {
  if (!active || !payload || payload.length === 0) return null;

  const item = payload[0].payload;

  return (
    <div
      className="w-[180px] rounded-md border p-2 text-xs shadow-md"
      style={{
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        color: tooltipText,
      }}
    >
      <div className="mb-2 font-semibold">{item.contractNo}</div>

      <div className="hidden sm:block mb-2 text-[11px] leading-relaxed text-muted-foreground">
        {item.title}
      </div>

      <div className="space-y-1">
        <div className="flex justify-between gap-2">
          <span>Start</span>
          <span>{formatDate(item.start)}</span>
        </div>

        <div className="flex justify-between gap-2">
          <span>End</span>
          <span>{formatDate(item.end)}</span>
        </div>

        <div className="flex justify-between gap-2">
          <span>Target</span>
          <span>{formatDate(item.targetCompletion)}</span>
        </div>
      </div>
    </div>
  );
}

export function ContractTimelineChart({ data }: ContractTimelineChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const today = new Date().getTime();

  const AXIS_COLOR = isDark ? "#d1d5db" : "#6b7280";
  const GRID_COLOR = isDark ? "#4b5563" : "#d1d5db";
  const TOOLTIP_BG = isDark ? "#111827" : "#ffffff";
  const TOOLTIP_BORDER = isDark ? "#374151" : "#d1d5db";
  const TOOLTIP_TEXT = isDark ? "#f9fafb" : "#111827";

  const chartData = data
    .map((item) => {
      const start = getTime(item.startDate);
      const end = getTime(item.endDate);
      const targetCompletion = getTime(item.completionDate);

      return {
        ...item,
        label: item.contractNo,
        start,
        end,
        targetCompletion,
        period: start && end ? [start, end] : null,
      };
    })
    .filter((item) => item.start && item.end);

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader>
        <CardTitle>Contract Timeline</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 overflow-visible">
        <TimelineLegend />

        <div style={{ height: CHART_HEIGHT, overflow: "visible" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 32, right: 16, left: 4, bottom: 8 }}
              barCategoryGap={18}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={GRID_COLOR}
                horizontal={false}
              />

              <XAxis
                type="number"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(value) => formatDate(value)}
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
                  <CustomTooltip
                    tooltipBg={TOOLTIP_BG}
                    tooltipBorder={TOOLTIP_BORDER}
                    tooltipText={TOOLTIP_TEXT}
                  />
                }
                cursor={{ fill: GRID_COLOR, opacity: 0.2 }}
              />

              <ReferenceLine
                x={today}
                stroke="#ef4444"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                ifOverflow="extendDomain"
                label={{
                  value: "Today",
                  position: "top",
                  fill: "#ef4444",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />

              <Bar
                dataKey="period"
                shape={(props: any) => <ContractPeriodBar {...props} />}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
