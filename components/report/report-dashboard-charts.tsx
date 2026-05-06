"use client";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  LabelList,
} from "recharts";

import { DepartmentComparisonItem } from "@/lib/dashboard";
import { formatCurrencyChart } from "@/lib/format";

type Props = {
  data: DepartmentComparisonItem[];
};

const CHART_HEIGHT = 400; // smaller for print

const CONTRACT_COLOR = "#818cf8";
const SPK_COLOR = "#10b981";
const REALIZATION_COLOR = "#f59e0b";
const CONTRACTS_COUNT_COLOR = "#3b82f6";

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function ReportDashboardCharts({ data }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 print:break-inside-avoid">
      {/* ===== Operational Chart ===== */}
      <div className="border p-3">
        <h3 className="mb-1 text-sm font-semibold">
          Operational Distribution by Department
        </h3>

        <div className="mb-2 flex items-center gap-4 text-[11px] text-gray-700">
          <div className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-blue-500" />
            <span>Contracts</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-green-500" />
            <span>SPK</span>
          </div>
        </div>

        <div style={{ height: CHART_HEIGHT }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />

              <XAxis
                type="number"
                tickFormatter={formatNumber}
                tick={{ fontSize: 10 }}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={90}
                tick={{ fontSize: 10 }}
              />

              {/* ❌ NO TOOLTIP FOR PRINT */}

              <Bar
                dataKey="totalContracts"
                fill={CONTRACTS_COUNT_COLOR}
                barSize={8}
              >
                <LabelList
                  dataKey="totalContracts"
                  position="right"
                  fontSize={9}
                />
              </Bar>

              <Bar dataKey="totalSpk" fill={SPK_COLOR} barSize={8}>
                <LabelList dataKey="totalSpk" position="right" fontSize={9} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ===== Financial Chart ===== */}
      <div className="border p-3">
        <h3 className="mb-1 text-sm font-semibold">
          Financial Distribution by Department
        </h3>

        <div className="mb-2 flex items-center gap-4 text-[11px] text-gray-700">
          <div className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-indigo-400" />
            <span>Contract</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-green-500" />
            <span>SPK</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-amber-500" />
            <span>Realization</span>
          </div>
        </div>

        <div style={{ height: CHART_HEIGHT }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />

              <XAxis
                type="number"
                tickFormatter={formatCurrencyChart}
                tick={{ fontSize: 10 }}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={90}
                tick={{ fontSize: 10 }}
              />

              {/* ❌ NO TOOLTIP */}

              <Bar
                dataKey="totalContractValue"
                fill={CONTRACT_COLOR}
                barSize={8}
              >
                <LabelList
                  dataKey="totalContractValue"
                  position="right"
                  fontSize={9}
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyChart(value) : ""
                  }
                />
              </Bar>

              <Bar dataKey="totalSpkValue" fill={SPK_COLOR} barSize={6}>
                <LabelList
                  dataKey="totalSpkValue"
                  position="right"
                  fontSize={9}
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyChart(value) : ""
                  }
                />
              </Bar>

              <Bar
                dataKey="totalRealization"
                fill={REALIZATION_COLOR}
                barSize={4}
              >
                <LabelList
                  dataKey="totalRealization"
                  position="right"
                  fontSize={9}
                  formatter={(value) =>
                    typeof value === "number" ? formatCurrencyChart(value) : ""
                  }
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
