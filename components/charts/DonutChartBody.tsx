"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatShortRupiah } from "@/lib/finance";
import {
  hasActiveChartFilter,
  isChartDatumActive,
  type CustomChartActiveFilters,
  type CustomChartDatum,
} from "@/lib/charts";
import { ChartTooltip } from "./ChartTooltip";

interface DonutChartBodyProps {
  data: CustomChartDatum[];
  activeFilters: CustomChartActiveFilters;
  onSelectDatum: (datum: CustomChartDatum) => void;
}

function formatSharePercent(value: number): string {
  if (value > 0 && value < 1) return "<1%";
  return `${Math.round(value)}%`;
}

export function DonutChartBody({
  data,
  activeFilters,
  onSelectDatum,
}: DonutChartBodyProps) {
  const donutData = data.filter((item) => item.value > 0);
  const total = donutData.reduce((sum, item) => sum + item.value, 0);
  const hasActiveFilter = hasActiveChartFilter(activeFilters);
  const paddingAngle =
    donutData.length > 1
      ? Math.max(1, Math.min(4, 16 / donutData.length))
      : 0;

  return (
    <div className="flex flex-col items-center gap-3 sm:h-[200px] sm:flex-row">
      <div className="relative h-[160px] w-[160px] shrink-0 sm:h-[176px] sm:w-[176px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={donutData}
              dataKey="value"
              nameKey="name"
              innerRadius={52}
              outerRadius={76}
              paddingAngle={paddingAngle}
              cornerRadius={donutData.length > 1 ? 4 : 0}
              stroke="none"
              onClick={(_entry, index) => {
                const datum = donutData[index];
                if (datum?.filter) onSelectDatum(datum);
              }}
            >
              {donutData.map((entry, idx) => {
                const selected = isChartDatumActive(entry, activeFilters);
                const opacity = !hasActiveFilter
                  ? 1
                  : selected
                    ? 1
                    : 0.32;
                return (
                  <Cell
                    key={`${entry.name}-${idx}`}
                    fill={entry.color}
                    opacity={opacity}
                    className="cursor-pointer transition-opacity duration-200 outline-none"
                  />
                );
              })}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-caption text-muted">Total</span>
          <span className="text-label font-bold text-ink tabular-nums">
            {formatShortRupiah(total)}
          </span>
        </div>
      </div>

      <div className="max-h-[176px] min-w-0 flex-1 space-y-0.5 overflow-y-auto pr-1">
        {donutData.map((entry, idx) => {
          const share = total > 0 ? (entry.value / total) * 100 : 0;
          const selected = isChartDatumActive(entry, activeFilters);
          const dimmed = hasActiveFilter && !selected;
          return (
            <button
              key={`${entry.name}-${idx}`}
              type="button"
              aria-pressed={selected}
              title={entry.name}
              onClick={() => {
                if (entry.filter) onSelectDatum(entry);
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-left text-caption transition cursor-pointer ${
                selected ? "bg-surface-muted" : "hover:bg-surface-muted/60"
              } ${dimmed ? "opacity-45" : "opacity-100"}`}
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-[3px]"
                  style={{ backgroundColor: entry.color }}
                />
                <span
                  className={`truncate ${
                    selected ? "font-semibold text-ink" : "text-ink"
                  }`}
                >
                  {entry.name}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end tabular-nums">
                <span className="text-caption font-medium leading-tight text-ink">
                  {formatShortRupiah(entry.value)}
                </span>
                <span className="text-[11px] leading-tight text-muted">
                  {formatSharePercent(share)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
