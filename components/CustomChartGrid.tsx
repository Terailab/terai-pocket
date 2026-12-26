"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MessageCirclePlus, X } from "lucide-react";
import {
  CUSTOM_CHART_TYPES,
  type CustomChartConfig,
  type CustomChartType,
  type Transaction,
} from "@/lib/schema";
import { formatRupiah, formatShortRupiah } from "@/lib/finance-engine";
import {
  chartTypeLabel,
  computeCustomChartData,
  type CustomChartDatum,
} from "@/lib/custom-charts";

interface CustomChartGridProps {
  charts: CustomChartConfig[];
  transactions: Transaction[];
  selectedMonth: string;
  todayIso: string;
  onChangeType: (id: string, nextType: CustomChartType) => void;
  onRemoveChart: (id: string) => void;
  onAskChatForChart: (prompt?: string) => void;
}

function shortTick(value: number): string {
  if (value <= 0) return "0";
  if (value >= 1_000_000) {
    const jt = value / 1_000_000;
    return `${jt % 1 === 0 ? jt.toFixed(0) : jt.toFixed(1).replace(".", ",")}jt`;
  }
  if (value >= 1_000) return `${Math.round(value / 1_000)}rb`;
  return String(value);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: CustomChartDatum }>;
  isDual?: boolean;
}

function CustomTooltip({ active, payload, isDual }: CustomTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2 text-[12px] shadow-lg backdrop-blur">
      <p className="font-semibold text-zinc-900">{item.name}</p>
      {isDual ? (
        <div className="mt-1 space-y-0.5 tabular-nums">
          <p className="text-emerald-700">
            Masuk: <strong>{formatRupiah(item.secondaryValue ?? 0)}</strong>
          </p>
          <p className="text-zinc-800">
            Keluar: <strong>{formatRupiah(item.value)}</strong>
          </p>
        </div>
      ) : (
        <p className="mt-0.5 font-semibold text-zinc-800 tabular-nums">
          {formatRupiah(item.value)}
          {item.count !== undefined && item.count > 0 && (
            <span className="font-normal text-zinc-500"> · {item.count}×</span>
          )}
        </p>
      )}
    </div>
  );
}

function ChartBody({
  chart,
  data,
}: {
  chart: CustomChartConfig;
  data: CustomChartDatum[];
}) {
  const nonZeroTotal = data.reduce(
    (sum, item) => sum + item.value + (item.secondaryValue ?? 0),
    0,
  );
  if (data.length === 0 || nonZeroTotal === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-[12px] text-zinc-400">
        Belum ada catatan yang cocok bulan ini.
      </div>
    );
  }

  const isDual = chart.metric === "income_vs_expense_daily";
  const accent = chart.color ?? "#10b981";
  const donutData = data.filter((d) => d.value > 0);

  if (chart.chartType === "donut") {
    return (
      <div className="flex flex-col items-center gap-3 sm:h-[200px] sm:flex-row">
        <div className="relative h-[160px] w-[160px] shrink-0 sm:h-[180px] sm:w-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={76}
                paddingAngle={2.5}
                cornerRadius={5}
                stroke="none"
              >
                {donutData.map((entry, idx) => (
                  <Cell key={`${entry.name}-${idx}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] text-zinc-400">Total</span>
            <span className="text-[13px] font-bold text-zinc-900 tabular-nums">
              {formatShortRupiah(donutData.reduce((s, d) => s + d.value, 0))}
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-1 overflow-y-auto max-h-[175px] pr-1">
          {donutData.map((d, idx) => (
            <div
              key={`${d.name}-${idx}`}
              className="flex items-center justify-between gap-2 text-[11px]"
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                <span className="truncate text-zinc-700">{d.name}</span>
              </span>
              <span className="shrink-0 font-medium text-zinc-800 tabular-nums">
                {formatShortRupiah(d.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (chart.chartType === "line") {
    return (
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#71717a", fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={shortTick}
              tick={{ fill: "#71717a", fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip isDual={isDual} />} />
            {isDual && (
              <Line
                type="monotone"
                dataKey="secondaryValue"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 2.5 }}
              />
            )}
            <Line
              type="monotone"
              dataKey="value"
              stroke={isDual ? "#fb7185" : accent}
              strokeWidth={2.5}
              dot={{ r: 2.5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (chart.chartType === "area") {
    const gradId = `custom-area-${chart.id.replace(/[^a-zA-Z0-9]/g, "")}`;
    return (
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDual ? "#fb7185" : accent} stopOpacity={0.28} />
                <stop offset="100%" stopColor={isDual ? "#fb7185" : accent} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#71717a", fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={shortTick}
              tick={{ fill: "#71717a", fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip isDual={isDual} />} />
            {isDual && (
              <Area
                type="monotone"
                dataKey="secondaryValue"
                stroke="#10b981"
                strokeWidth={2}
                fill="#10b981"
                fillOpacity={0.12}
              />
            )}
            <Area
              type="monotone"
              dataKey="value"
              stroke={isDual ? "#fb7185" : accent}
              strokeWidth={2.5}
              fill={`url(#${gradId})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#71717a", fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={shortTick}
            tick={{ fill: "#71717a", fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip isDual={isDual} />} />
          {isDual && (
            <Bar
              dataKey="secondaryValue"
              fill="#10b981"
              radius={[5, 5, 0, 0]}
              maxBarSize={22}
            />
          )}
          <Bar
            dataKey="value"
            fill={isDual ? "#fb7185" : accent}
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          >
            {!isDual &&
              data.map((entry, idx) => (
                <Cell key={`${entry.name}-${idx}`} fill={entry.color} />
              ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const CHART_IDEAS = [
  "tambah chart top 5 pengeluaran terbesar",
  "tambah chart mingguan",
  "tambah chart donat cara bayar",
];

export function CustomChartGrid({
  charts,
  transactions,
  selectedMonth,
  todayIso,
  onChangeType,
  onRemoveChart,
  onAskChatForChart,
}: CustomChartGridProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900">
            Chart pilihanmu
          </h2>
          <p className="text-[12px] text-zinc-500">
            Tambahkan atau ubah grafik sendiri cukup lewat tab Chat
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAskChatForChart()}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-50 cursor-pointer"
        >
          <MessageCirclePlus className="h-3.5 w-3.5" />
          Minta chart lewat Chat
        </button>
      </div>

      {charts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300/90 bg-white/70 p-4">
          <p className="text-[12px] text-zinc-500">
            Belum ada chart tambahan. Coba kirim salah satu contoh ini di Chat:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {CHART_IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => onAskChatForChart(idea)}
                className="rounded-full bg-white px-3 py-1 text-[12px] text-zinc-700 ring-1 ring-zinc-200 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 cursor-pointer"
              >
                + {idea}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {charts.map((chart) => {
            const data = computeCustomChartData(
              chart,
              transactions,
              selectedMonth,
              todayIso,
            );
            return (
              <div
                key={chart.id}
                className="rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[14px] font-semibold text-zinc-900">
                        {chart.title}
                      </h3>
                      {chart.categoryFilter && (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                          {chart.categoryFilter}
                        </span>
                      )}
                    </div>
                    {chart.subtitle && (
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {chart.subtitle}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveChart(chart.id)}
                    className="rounded-lg p-1 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    title="Hapus chart"
                    aria-label={`Hapus chart ${chart.title}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3">
                  <ChartBody chart={chart} data={data} />
                </div>

                {/* Quick Chart Type Switcher */}
                <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5">
                  <span className="text-[11px] text-zinc-400">Model grafik</span>
                  <div className="inline-flex rounded-full bg-zinc-100 p-0.5">
                    {CUSTOM_CHART_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onChangeType(chart.id, t)}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                          chart.chartType === t
                            ? "bg-white text-zinc-900 shadow-xs"
                            : "text-zinc-500 hover:text-zinc-800"
                        }`}
                      >
                        {chartTypeLabel(t)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
