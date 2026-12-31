"use client";

import React from "react";
import { LOCKED_CHART_COLORS } from "@/lib/charts";
import type { CustomChartSeries } from "@/lib/schema";

interface ChartSeriesLegendProps {
  isDual: boolean;
  series: CustomChartSeries[];
}

export function ChartSeriesLegend({ isDual, series }: ChartSeriesLegendProps) {
  const primaryLabel =
    series.find((entry) => entry.key === "value")?.label ?? "Nilai";
  const secondaryLabel =
    series.find((entry) => entry.key === "secondaryValue")?.label ??
    "Pembanding";

  return (
    <div className="mb-1 flex items-center justify-end gap-3 overflow-hidden whitespace-nowrap text-caption text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="h-0.5 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: LOCKED_CHART_COLORS.periwinkle }}
        />
        {primaryLabel}
      </span>
      {isDual && (
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-0.5 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: LOCKED_CHART_COLORS.lavender }}
          />
          {secondaryLabel}
        </span>
      )}
    </div>
  );
}
