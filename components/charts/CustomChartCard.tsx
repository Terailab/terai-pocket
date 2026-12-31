"use client";

import React from "react";
import { Pin } from "lucide-react";
import {
  CUSTOM_CHART_TYPES,
  type CustomChartType,
  type Transaction,
} from "@/lib/schema";
import {
  chartTypeLabel,
  computeCustomChartData,
  type CustomChartActiveFilters,
  type CustomChartDatum,
} from "@/lib/charts";
import type { CustomChartConfig } from "@/lib/schema";
import { ChartBody } from "./ChartBody";

interface CustomChartCardProps {
  chart: CustomChartConfig;
  transactions: Transaction[];
  selectedMonth: string;
  todayIso: string;
  activeFilters: CustomChartActiveFilters;
  onChangeType: (id: string, nextType: CustomChartType) => void;
  onSelectDatum: (datum: CustomChartDatum) => void;
}

export function CustomChartCard({
  chart,
  transactions,
  selectedMonth,
  todayIso,
  activeFilters,
  onChangeType,
  onSelectDatum,
}: CustomChartCardProps) {
  const data = computeCustomChartData(
    chart,
    transactions,
    selectedMonth,
    todayIso,
  );

  return (
    <article className="rounded-2xl border border-line bg-[#FAFAFA] p-4 dark:bg-[#121214] sm:p-5">
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <h3
              className="truncate text-body font-semibold tracking-tight text-ink"
              title={chart.title}
            >
              {chart.title}
            </h3>
            {chart.pinned && (
              <Pin
                aria-label="Disematkan di atas"
                className="h-3 w-3 shrink-0 fill-current text-muted"
              />
            )}
            {chart.meta.categoryFilter && (
              <span className="shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-caption font-medium text-muted">
                {chart.meta.categoryFilter}
              </span>
            )}
          </div>
          {chart.subtitle && (
            <p
              className="mt-0.5 truncate text-caption text-muted"
              title={chart.subtitle}
            >
              {chart.subtitle}
            </p>
          )}
        </div>
      </header>

      <div className="mt-3">
        <ChartBody
          chart={chart}
          data={data}
          activeFilters={activeFilters}
          onSelectDatum={onSelectDatum}
        />
      </div>

      <ChartTypeSwitcher chart={chart} onChangeType={onChangeType} />
    </article>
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
    <div className="mt-3 flex items-center justify-between gap-2">
      <span className="shrink-0 whitespace-nowrap text-caption text-muted">
        Model grafik
      </span>
      <div
        role="group"
        aria-label="Model grafik"
        className="inline-flex shrink-0"
      >
        {CUSTOM_CHART_TYPES.map((type) => {
          const active = chart.type === type;
          return (
            <button
              key={type}
              type="button"
              aria-pressed={active}
              onClick={() => onChangeType(chart.id, type)}
              className={`inline-flex h-8 items-center whitespace-nowrap rounded-full px-1.5 text-caption font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-ink text-background"
                  : "text-muted hover:text-ink"
              }`}
            >
              {chartTypeLabel(type)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
