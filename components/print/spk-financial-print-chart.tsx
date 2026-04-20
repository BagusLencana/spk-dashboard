"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type SpkFinancialPrintChartItem = {
  id: string;
  noSpk: string;
  title: string;
  nilaiSpk: number;
  realisasi: number;
  remaining: number;
};

type SpkFinancialPrintChartProps = {
  data: SpkFinancialPrintChartItem[];
};

const ROW_HEIGHT = 44;
const MIN_CHART_HEIGHT = 320;
const Y_AXIS_WIDTH = 150;
const REALIZATION_COLOR = "#3b82f6";

function formatCurrencyShort(value: number) {
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1)} B`;
  }

  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} M`;
  }

  return `Rp ${value.toLocaleString("id-ID")}`;
}

function formatCurrencyFull(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getRemainingBarColor(item: SpkFinancialPrintChartItem) {
  if (item.nilaiSpk <= 0) return "#22c55e";

  const usedRatio = item.realisasi / item.nilaiSpk;

  if (usedRatio >= 0.9) return "#ef4444";
  if (usedRatio >= 0.7) return "#f59e0b";
  return "#22c55e";
}

function getUsedPercent(item: SpkFinancialPrintChartItem) {
  if (item.nilaiSpk <= 0) return 0;
  return (item.realisasi / item.nilaiSpk) * 100;
}

function CustomTooltip() {
  return null;
}

export function SpkFinancialPrintChart({ data }: SpkFinancialPrintChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-md border border-dashed text-sm text-slate-500">
        No SPK financial data available
      </div>
    );
  }

  const chartHeight = Math.max(MIN_CHART_HEIGHT, data.length * ROW_HEIGHT);

  return (
    <div className="space-y-4 print:space-y-3">
      <div className="rounded-md border p-3 print:border-slate-300 print:p-2">
        <div style={{ height: chartHeight, width: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              barCategoryGap={12}
              margin={{ top: 8, right: 36, left: 8, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#d1d5db"
                horizontal={false}
              />
              <XAxis
                type="number"
                tickFormatter={formatCurrencyShort}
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

              <Bar
                dataKey="realisasi"
                name="Realization"
                stackId="financial"
                fill={REALIZATION_COLOR}
                radius={[0, 0, 0, 0]}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="realisasi"
                  position="insideLeft"
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyShort(value) : ""
                  }
                  style={{ fill: "#ffffff", fontSize: 11, fontWeight: 600 }}
                />
              </Bar>

              <Bar
                dataKey="remaining"
                name="Remaining"
                stackId="financial"
                radius={[0, 6, 6, 0]}
                isAnimationActive={false}
              >
                {data.map((entry) => (
                  <Cell
                    key={`remaining-${entry.id}`}
                    fill={getRemainingBarColor(entry)}
                  />
                ))}

                <LabelList
                  dataKey="remaining"
                  position="right"
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyShort(value) : ""
                  }
                  style={{ fill: "#111827", fontSize: 11, fontWeight: 500 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-slate-600 print:text-[11px]">
        <span className="rounded-full border px-2 py-1">Blue: realization</span>
        <span className="rounded-full border px-2 py-1">
          Green: healthy remaining
        </span>
        <span className="rounded-full border px-2 py-1">
          Amber: watchlist remaining
        </span>
        <span className="rounded-full border px-2 py-1">
          Red: near exhausted
        </span>
      </div>

      <div className="overflow-hidden rounded-md border print:break-inside-avoid">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50">
              <th className="border px-3 py-2 text-left">No SPK</th>
              <th className="border px-3 py-2 text-left">Title</th>
              <th className="border px-3 py-2 text-right">SPK Value</th>
              <th className="border px-3 py-2 text-right">Realization</th>
              <th className="border px-3 py-2 text-right">Remaining</th>
              <th className="border px-3 py-2 text-right">Used %</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <td className="border px-3 py-2 font-medium">{item.noSpk}</td>
                <td className="border px-3 py-2">{item.title}</td>
                <td className="border px-3 py-2 text-right">
                  {formatCurrencyFull(item.nilaiSpk)}
                </td>
                <td className="border px-3 py-2 text-right">
                  {formatCurrencyFull(item.realisasi)}
                </td>
                <td className="border px-3 py-2 text-right">
                  {formatCurrencyFull(item.remaining)}
                </td>
                <td className="border px-3 py-2 text-right">
                  {getUsedPercent(item).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
