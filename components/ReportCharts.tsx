"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SummarySnapshot, TransactionCategory } from "@/lib/schema";
import {
  formatDateId,
  formatRupiah,
  formatShortRupiah,
} from "@/lib/finance-engine";
import {
  CATEGORY_COLORS,
  type DailySeriesPoint,
  type ReportInsights,
} from "@/lib/report-insights";

interface ReportChartsProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

type FlowMode = "cumulative" | "daily";

function shortAxisTick(value: number): string {
  if (value <= 0) return "0";
  if (value >= 1_000_000) {
    const jt = value / 1_000_000;
    return `${jt % 1 === 0 ? jt.toFixed(0) : jt.toFixed(1).replace(".", ",")}jt`;
  }
  if (value >= 1_000) return `${Math.round(value / 1_000)}rb`;
  return String(value);
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: DailySeriesPoint;
}

function FlowTooltip({
  active,
  payload,
  mode,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  mode: FlowMode;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2.5 text-[12px] shadow-lg backdrop-blur">
      <p className="font-semibold text-zinc-900">{formatDateId(point.isoDate)}</p>
      <div className="mt-1.5 space-y-1">
        {mode === "cumulative" ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-zinc-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Total keluar
              </span>
              <span className="font-semibold text-zinc-900 tabular-nums">
                {formatRupiah(point.cumulativeExpense)}
              </span>
            </div>
            {point.idealBudgetPace > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-zinc-500">
                  <span className="h-0.5 w-2.5 rounded-full bg-zinc-400" />
                  Batas ideal
                </span>
                <span className="font-medium text-zinc-600 tabular-nums">
                  {formatRupiah(point.idealBudgetPace)}
                </span>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-zinc-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Masuk
              </span>
              <span className="font-semibold text-emerald-700 tabular-nums">
                {formatRupiah(point.income)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-zinc-600">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                Keluar
              </span>
              <span className="font-semibold text-zinc-900 tabular-nums">
                {formatRupiah(point.expense)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface DonutTooltipPayloadItem {
  payload?: {
    category: TransactionCategory;
    total: number;
    sharePercent: number;
    count: number;
    color: string;
  };
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: DonutTooltipPayloadItem[];
}) {
  if (!active || !payload || !payload[0]?.payload) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2 text-[12px] shadow-lg backdrop-blur">
      <div className="flex items-center gap-1.5 font-semibold text-zinc-900">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        {item.category}
      </div>
      <p className="mt-1 font-semibold text-zinc-800 tabular-nums">
        {formatRupiah(item.total)}{" "}
        <span className="font-normal text-zinc-500">
          ({item.sharePercent.toFixed(0)}% · {item.count}×)
        </span>
      </p>
    </div>
  );
}

export function ReportCharts({
  summary,
  insights,
  activeCategory,
  onSelectCategory,
}: ReportChartsProps) {
  const [flowMode, setFlowMode] = useState<FlowMode>("cumulative");

  const donutData = summary.categoryBreakdown.map((item) => ({
    ...item,
    color: CATEGORY_COLORS[item.category] ?? "#64748b",
  }));

  return (
    <div className="space-y-4">
      {/* Row 1: Wide Daily / Cumulative Flow Chart */}
      <div className="rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900">
              {flowMode === "cumulative"
                ? "Jejak pengeluaran bulan ini"
                : "Keluar masuk per hari"}
            </h2>
            <p className="mt-0.5 text-[12px] text-zinc-500">
              {flowMode === "cumulative"
                ? "Bandingkan garis hijau dengan garis putus-putus batas ideal"
                : "Lihat tanggal mana yang paling ramai dan paling tenang"}
            </p>
          </div>

          <div className="inline-flex rounded-full bg-zinc-100 p-0.5 ring-1 ring-zinc-200/60">
            <button
              type="button"
              onClick={() => setFlowMode("cumulative")}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                flowMode === "cumulative"
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Kumulatif
            </button>
            <button
              type="button"
              onClick={() => setFlowMode("daily")}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                flowMode === "daily"
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Per hari
            </button>
          </div>
        </div>

        <div className="mt-4 h-[230px] w-full">
          {insights.dailySeries.length === 0 ? (
            <div className="flex h-full items-center justify-center text-[13px] text-zinc-400">
              Belum ada data untuk digambar.
            </div>
          ) : flowMode === "cumulative" ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={insights.dailySeries}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={shortAxisTick}
                  tick={{ fill: "#71717a", fontSize: 11 }}
                />
                <Tooltip content={<FlowTooltip mode="cumulative" />} />
                {summary.budgetBase > 0 && (
                  <Line
                    type="monotone"
                    dataKey="idealBudgetPace"
                    stroke="#a1a1aa"
                    strokeWidth={1.5}
                    strokeDasharray="5 5"
                    dot={false}
                    activeDot={false}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="cumulativeExpense"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#expenseFill)"
                  activeDot={{
                    r: 5,
                    fill: "#059669",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={insights.dailySeries}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                barGap={2}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#71717a", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={shortAxisTick}
                  tick={{ fill: "#71717a", fontSize: 11 }}
                />
                <Tooltip content={<FlowTooltip mode="daily" />} />
                <Bar
                  dataKey="income"
                  fill="#10b981"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={18}
                />
                <Bar
                  dataKey="expense"
                  fill="#fb7185"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Row 2: Category Donut + Payment Methods */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {/* Donut Card (3 cols) */}
        <div className="rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70 md:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900">
                Uangnya pergi ke mana?
              </h2>
              <p className="mt-0.5 text-[12px] text-zinc-500">
                Klik kategori untuk menyaring daftar di bawah
              </p>
            </div>
            {activeCategory !== "all" && (
              <button
                type="button"
                onClick={() => onSelectCategory("all")}
                className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:bg-zinc-200 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {donutData.length === 0 ? (
            <div className="flex h-[200px] items-center justify-center text-[13px] text-zinc-400">
              Belum ada uang keluar bulan ini.
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
              {/* Donut */}
              <div className="relative h-[185px] w-[185px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="total"
                      nameKey="category"
                      innerRadius={58}
                      outerRadius={82}
                      paddingAngle={2.5}
                      cornerRadius={5}
                      stroke="none"
                      onClick={(_data, index) => {
                        const target = donutData[index];
                        if (!target) return;
                        onSelectCategory(
                          activeCategory === target.category
                            ? "all"
                            : target.category,
                        );
                      }}
                    >
                      {donutData.map((entry) => {
                        const isDimmed =
                          activeCategory !== "all" &&
                          activeCategory !== entry.category;
                        return (
                          <Cell
                            key={entry.category}
                            fill={entry.color}
                            opacity={isDimmed ? 0.25 : 1}
                            className="cursor-pointer transition-opacity duration-200 outline-none"
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip content={<DonutTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-medium text-zinc-400">
                    Total keluar
                  </span>
                  <span className="mt-0.5 text-[15px] font-bold tracking-tight text-zinc-900 tabular-nums">
                    {formatShortRupiah(summary.expense)}
                  </span>
                </div>
              </div>

              {/* Clickable Legend */}
              <div className="w-full flex-1 space-y-1.5">
                {donutData.map((item) => {
                  const isActive = activeCategory === item.category;
                  const isDimmed = activeCategory !== "all" && !isActive;
                  return (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() =>
                        onSelectCategory(isActive ? "all" : item.category)
                      }
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-[12px] transition cursor-pointer ${
                        isActive
                          ? "bg-zinc-100 ring-1 ring-zinc-300"
                          : "hover:bg-zinc-50"
                      } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate font-medium text-zinc-700">
                          {item.category}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums text-zinc-500">
                        <strong className="font-semibold text-zinc-800">
                          {formatShortRupiah(item.total)}
                        </strong>{" "}
                        · {item.sharePercent.toFixed(0)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Payment Methods Card (2 cols) */}
        <div className="rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70 md:col-span-2">
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900">
            Cara bayar favorit
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            Yang paling sering kamu pakai
          </p>

          {insights.paymentBreakdown.length === 0 ? (
            <div className="flex h-[180px] items-center justify-center text-[13px] text-zinc-400">
              Belum ada transaksi keluar.
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {insights.paymentBreakdown.map((item) => (
                <div key={item.method}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-zinc-800">
                      {item.method === "Tidak diketahui"
                        ? "Belum diisi"
                        : item.method}{" "}
                      <span className="font-normal text-zinc-400">
                        ({item.count}×)
                      </span>
                    </span>
                    <span className="font-semibold text-zinc-900 tabular-nums">
                      {formatShortRupiah(item.total)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, item.sharePercent)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
