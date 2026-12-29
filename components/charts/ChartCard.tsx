"use client";

import React from "react";
import { X } from "lucide-react";
import {
  CUSTOM_CHART_TYPES,
  type CustomChartConfig,
  type CustomChartType,
  type Transaction,
} from "@/lib/schema";
import { chartTypeLabel, computeCustomChartData } from "@/lib/charts";
import { ChartBody } from "./ChartBody";

interface ChartCardProps {
  chart: CustomChartConfig;
  transactions: Transaction[];
  selectedMonth: string;
  todayIso: string;
  onChangeType: (id: string, nextType: CustomChartType) => void;
  onRemoveChart: (id: string) => void;
}

export function ChartCard({
  chart,
  transactions,
  selectedMonth,
  todayIso,
  onChangeType,
  onRemoveChart,
}: ChartCardProps) {
  const data = computeCustomChartData(
    chart,
    transactions,
    selectedMonth,
    todayIso,
  );

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-[#18181f]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
              {chart.title}
            </h3>
            {chart.categoryFilter && (
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {chart.categoryFilter}
              </span>
            )}
          </div>
          {chart.subtitle && (
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {chart.subtitle}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onRemoveChart(chart.id)}
          className="rounded-lg p-1 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          title="Hapus chart"
          aria-label={`Hapus chart ${chart.title}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3">
        <ChartBody chart={chart} data={data} />
      </div>

      <ChartTypeSwitcher chart={chart} onChangeType={onChangeType} />
    </div>
  );
}

function ChartTypeSwitcher({
  chart,
  onChangeType,
}: {
  chart: CustomChartConfig;
  onChangeType: (id: string, nextType: CustomChartType) => void;
}) {
  return (
    <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
      <span className="text-[11px] text-zinc-400 dark:text-zinc-500">Model grafik</span>
      <div className="inline-flex rounded-full bg-zinc-100 p-0.5 dark:bg-zinc-800/80">
        {CUSTOM_CHART_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChangeType(chart.id, t)}
            className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
              chart.chartType === t
                ? "bg-white text-zinc-900 shadow-xs dark:bg-[#18181f] dark:text-zinc-100"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {chartTypeLabel(t)}
          </button>
        ))}
      </div>
    </div>
  );
}
