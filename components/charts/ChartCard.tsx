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
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-body font-semibold text-ink">
              {chart.title}
            </h3>
            {chart.categoryFilter && (
              <span className="rounded-full bg-surface-muted px-2 py-0.5 text-caption font-medium text-muted">
                {chart.categoryFilter}
              </span>
            )}
          </div>
          {chart.subtitle && (
            <p className="mt-0.5 text-caption text-muted">
              {chart.subtitle}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onRemoveChart(chart.id)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-subtle transition hover:bg-danger-soft hover:text-danger cursor-pointer"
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
    <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
      <span className="text-caption text-subtle">Model grafik</span>
      <div className="inline-flex rounded-full bg-surface-muted p-0.5">
        {CUSTOM_CHART_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChangeType(chart.id, t)}
            className={`inline-flex min-h-11 items-center rounded-full px-3 py-1.5 text-caption font-medium transition cursor-pointer ${
              chart.chartType === t
                ? "bg-surface text-ink shadow-card"
                : "text-muted hover:text-ink"
            }`}
          >
            {chartTypeLabel(t)}
          </button>
        ))}
      </div>
    </div>
  );
}
