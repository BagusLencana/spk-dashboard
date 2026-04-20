"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMemo } from "react";

export type SpkTimelinePrintChartItem = {
  id: string;
  noSpk: string;
  title: string;
  mulai: Date | string | null;
  selesaiTarget: Date | string | null;
  selesaiActual: Date | string | null;
  progressSpk: number | null;
  statusSpk: string | null;
};

type SpkTimelinePrintChartProps = {
  data: SpkTimelinePrintChartItem[];
};

type TimelineState = "ACTIVE" | "DELAYED" | "COMPLETED" | "CANCELLED";

type PreparedTimelineItem = {
  id: string;
  noSpk: string;
  title: string;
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

const DAY_MS = 1000 * 60 * 60 * 24;
const ROW_HEIGHT = 44;
const MIN_CHART_HEIGHT = 320;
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

function getStatusLabel(status: TimelineState) {
  if (status === "COMPLETED") return "Completed";
  if (status === "DELAYED") return "Delayed";
  if (status === "CANCELLED") return "Cancelled";
  return "Active";
}

function CustomTooltip() {
  return null;
}

export function SpkTimelinePrintChart({ data }: SpkTimelinePrintChartProps) {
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
      offsetShifted: item.startOffset + shift,
      duration: Math.max(1, item.endOffset - item.startOffset),
    }));
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-md border border-dashed text-sm text-slate-500">
        No SPK timeline data available
      </div>
    );
  }

  if (prepared.length === 0) {
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-md border border-dashed text-sm text-slate-500">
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
    <div className="space-y-4 print:space-y-3">
      <div className="rounded-md border p-3 print:border-slate-300 print:p-2">
        <div style={{ height: chartHeight, width: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={prepared}
              layout="vertical"
              barCategoryGap={12}
              margin={{ top: 8, right: 20, left: 8, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#d1d5db"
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
                stroke="#6b7280"
                tick={{ fill: "#6b7280", fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="noSpk"
                width={Y_AXIS_WIDTH}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#374151", fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip />} />

              <ReferenceLine
                x={shift}
                stroke="#6b7280"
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

                <LabelList
                  dataKey="progressSpk"
                  position="right"
                  formatter={(value: number | null) => `${value ?? 0}%`}
                  style={{ fill: "#111827", fontSize: 11, fontWeight: 500 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-slate-600 print:text-[11px]">
        <span className="rounded-full border px-2 py-1">Blue: active</span>
        <span className="rounded-full border px-2 py-1">Red: delayed</span>
        <span className="rounded-full border px-2 py-1">Green: completed</span>
        <span className="rounded-full border px-2 py-1">Grey: cancelled</span>
      </div>

      <div className="overflow-hidden rounded-md border print:break-inside-avoid">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50">
              <th className="border px-3 py-2 text-left">No SPK</th>
              <th className="border px-3 py-2 text-left">Title</th>
              <th className="border px-3 py-2 text-right">Start Date</th>
              <th className="border px-3 py-2 text-right">Target Date</th>
              <th className="border px-3 py-2 text-right">Actual Date</th>
              <th className="border px-3 py-2 text-right">Progress</th>
              <th className="border px-3 py-2 text-right">Status</th>
              <th className="border px-3 py-2 text-right">Range</th>
            </tr>
          </thead>
          <tbody>
            {prepared.map((item) => (
              <tr key={item.id}>
                <td className="border px-3 py-2 font-medium">{item.noSpk}</td>
                <td className="border px-3 py-2">{item.title}</td>
                <td className="border px-3 py-2 text-right">
                  {formatDate(item.mulai)}
                </td>
                <td className="border px-3 py-2 text-right">
                  {formatDate(item.selesaiTarget)}
                </td>
                <td className="border px-3 py-2 text-right">
                  {formatDate(item.selesaiActual)}
                </td>
                <td className="border px-3 py-2 text-right">
                  {item.progressSpk ?? 0}%
                </td>
                <td className="border px-3 py-2 text-right">
                  {getStatusLabel(item.status)}
                </td>
                <td className="border px-3 py-2 text-right">
                  {item.startOffset}d to {item.endOffset}d
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
