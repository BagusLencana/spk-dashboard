"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";

export type SpkTimelineChartItem = {
  id: string;
  noSpk: string;
  title: string;
  mulai: Date | string | null;
  selesaiTarget: Date | string | null;
  selesaiActual: Date | string | null;
  progressSpk: number | null;
  statusSpk: string | null;
};

type SpkTimelineChartProps = {
  data: SpkTimelineChartItem[];
};

type TimelineState = "ACTIVE" | "DELAYED" | "COMPLETED" | "CANCELLED";

type PreparedTimelineItem = {
  id: string;
  noSpk: string;
  title: string;
  label: string;
  mulai: Date | null;
  selesaiTarget: Date | null;
  selesaiActual: Date | null;
  progressSpk: number | null;
  statusSpk: string | null;
  status: TimelineState;
  startOffset: number;
  endOffset: number;
  offsetShifted: number;
  duration: number;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: PreparedTimelineItem;
  }>;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
};

const DAY_MS = 1000 * 60 * 60 * 24;
const ROW_HEIGHT = 40;
const MIN_CHART_HEIGHT = 340;
const MAX_SCROLL_HEIGHT = 440;
const Y_AXIS_WIDTH = 150;

function toDate(value: Date | string | null) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function diffDays(from: Date, to: Date) {
  return Math.round(
    (startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS,
  );
}

function formatDate(value: Date | string | null) {
  const date = toDate(value);
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function truncateLabel(value: string, max = 22) {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}...`;
}

function getTimelineState(spk: {
  statusSpk: string | null;
  selesaiTarget: Date | null;
}): TimelineState {
  const today = startOfDay(new Date());
  const rawStatus = (spk.statusSpk ?? "").toUpperCase();

  if (rawStatus === "CANCELLED" || rawStatus === "CANCELED") {
    return "CANCELLED";
  }

  if (rawStatus === "COMPLETED") {
    return "COMPLETED";
  }

  const isDelayed =
    spk.selesaiTarget !== null &&
    startOfDay(new Date(spk.selesaiTarget)) < today;

  if (isDelayed) return "DELAYED";

  return "ACTIVE";
}

function getBarColor(status: TimelineState) {
  if (status === "COMPLETED") return "#22c55e";
  if (status === "DELAYED") return "#ef4444";
  if (status === "CANCELLED") return "#9ca3af";
  return "#3b82f6";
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

  return (
    <div
      className="w-[340px] max-w-[340px] rounded-md border p-3 shadow-md"
      style={{
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        color: tooltipText,
      }}
    >
      <div className="mb-3 border-b pb-2">
        <div className="text-sm font-semibold break-words">{item.noSpk}</div>
        <div className="mt-1 text-xs leading-relaxed text-muted-foreground break-words whitespace-normal">
          {item.title}
        </div>
      </div>

      <div className="space-y-1.5 text-sm">
        <div className="grid grid-cols-[90px_1fr] gap-x-4">
          <span>Start</span>
          <span className="text-right">{formatDate(item.mulai)}</span>
        </div>

        <div className="grid grid-cols-[90px_1fr] gap-x-4">
          <span>Target</span>
          <span className="text-right">{formatDate(item.selesaiTarget)}</span>
        </div>

        <div className="grid grid-cols-[90px_1fr] gap-x-4">
          <span>Actual</span>
          <span className="text-right">{formatDate(item.selesaiActual)}</span>
        </div>

        <div className="grid grid-cols-[90px_1fr] gap-x-4">
          <span>Progress</span>
          <span className="text-right">{item.progressSpk ?? 0}%</span>
        </div>

        <div className="grid grid-cols-[90px_1fr] gap-x-4">
          <span>Status</span>
          <span className="text-right">{item.status}</span>
        </div>

        <div className="mt-2 grid grid-cols-[90px_1fr] gap-x-4 border-t pt-2">
          <span>Timeline</span>
          <span className="text-right">
            {item.startOffset}d to {item.endOffset}d
          </span>
        </div>
      </div>
    </div>
  );
}

export function SpkTimelineChart({ data }: SpkTimelineChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const AXIS_COLOR = isDark ? "#d1d5db" : "#6b7280";
  const GRID_COLOR = isDark ? "#4b5563" : "#d1d5db";
  const TOOLTIP_BG = isDark ? "#111827" : "#ffffff";
  const TOOLTIP_BORDER = isDark ? "#374151" : "#d1d5db";
  const TOOLTIP_TEXT = isDark ? "#f9fafb" : "#111827";

  const prepared = useMemo(() => {
    const today = startOfDay(new Date());

    const parsed = data
      .map((item) => {
        const mulai = toDate(item.mulai);
        const selesaiTarget = toDate(item.selesaiTarget);
        const selesaiActual = toDate(item.selesaiActual);

        return {
          ...item,
          mulai,
          selesaiTarget,
          selesaiActual,
        };
      })
      .filter((item) => item.mulai && item.selesaiTarget);

    const timelineBase = parsed.map((item) => {
      const status = getTimelineState({
        statusSpk: item.statusSpk,
        selesaiTarget: item.selesaiTarget,
      });

      const startOffset = diffDays(today, item.mulai!);

      const endDate =
        status === "COMPLETED" && item.selesaiActual
          ? item.selesaiActual
          : item.selesaiTarget!;

      const endOffset = diffDays(today, endDate);

      return {
        ...item,
        status,
        startOffset,
        endOffset,
      };
    });

    if (timelineBase.length === 0) return [];

    const minOffset = Math.min(
      ...timelineBase.map((item) => item.startOffset),
      0,
    );
    const maxOffset = Math.max(
      ...timelineBase.map((item) => item.endOffset),
      0,
    );

    const paddingDays = 7;
    const maxAbsOffset = Math.max(Math.abs(minOffset), Math.abs(maxOffset));
    const axisExtent = maxAbsOffset + paddingDays;
    const shift = axisExtent;

    return timelineBase.map((item) => ({
      ...item,
      label: truncateLabel(item.noSpk, 22),
      offsetShifted: item.startOffset + shift,
      duration: Math.max(1, item.endOffset - item.startOffset),
    }));
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        No SPK timeline data available
      </div>
    );
  }

  if (prepared.length === 0) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        No valid SPK start and target dates available
      </div>
    );
  }

  const minOffset = Math.min(...prepared.map((item) => item.startOffset), 0);
  const maxOffset = Math.max(...prepared.map((item) => item.endOffset), 0);
  const paddingDays = 7;
  const maxAbsOffset = Math.max(Math.abs(minOffset), Math.abs(maxOffset));
  const axisExtent = maxAbsOffset + paddingDays;
  const chartMin = -axisExtent;
  const chartMax = axisExtent;
  const shift = axisExtent;
  const xDomainMax = chartMax - chartMin;

  const chartHeight = Math.max(MIN_CHART_HEIGHT, prepared.length * ROW_HEIGHT);

  return (
    <div className="space-y-4">
      <div
        className="overflow-y-auto rounded-md border p-3"
        style={{ maxHeight: MAX_SCROLL_HEIGHT }}
      >
        <div style={{ height: chartHeight, minWidth: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={prepared}
              layout="vertical"
              barCategoryGap={12}
              margin={{ top: 8, right: 16, left: 12, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={GRID_COLOR}
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, xDomainMax]}
                tickFormatter={(value) => {
                  const relative = value - shift;
                  if (relative === 0) return "Today";
                  return `${relative}d`;
                }}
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
                offset={16}
              />

              <ReferenceLine
                x={shift}
                stroke={AXIS_COLOR}
                strokeDasharray="4 4"
                ifOverflow="extendDomain"
              />

              <Bar
                dataKey="offsetShifted"
                stackId="timeline"
                fill="transparent"
                isAnimationActive={false}
              />

              <Bar
                dataKey="duration"
                name="Timeline"
                stackId="timeline"
                radius={[6, 6, 6, 6]}
                isAnimationActive={false}
              >
                {prepared.map((entry) => (
                  <Cell key={entry.id} fill={getBarColor(entry.status)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        <span className="rounded-full border px-2 py-1">Blue: active</span>
        <span className="rounded-full border px-2 py-1">Red: delayed</span>
        <span className="rounded-full border px-2 py-1">Green: completed</span>
        <span className="rounded-full border px-2 py-1">Grey: cancelled</span>
        <span className="rounded-full border px-2 py-1">
          Negative = before today
        </span>
        <span className="rounded-full border px-2 py-1">
          Positive = after today
        </span>
      </div>
    </div>
  );
}
