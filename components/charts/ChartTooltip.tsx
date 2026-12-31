"use client";

import React from "react";
import { formatRupiah } from "@/lib/finance";
import { LOCKED_CHART_COLORS, type CustomChartDatum } from "@/lib/charts";
import type { CustomChartSeries } from "@/lib/schema";

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: CustomChartDatum }>;
  isDual?: boolean;
  series?: CustomChartSeries[];
}

function TooltipRow({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <p className="flex items-center justify-between gap-4 text-ink">
      <span className="inline-flex items-center gap-1.5 text-muted">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-[3px]"
          style={{ backgroundColor: color }}
        />
        {label}
      </span>
      <strong className="tabular-nums">{value}</strong>
    </p>
  );
}

export function ChartTooltip({
  active,
  payload,
  isDual,
  series,
}: ChartTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  const primaryLabel =
    series?.find((entry) => entry.key === "value")?.label ?? "Nilai";
  const secondaryLabel =
    series?.find((entry) => entry.key === "secondaryValue")?.label ??
    "Pembanding";

  return (
    <div className="pointer-events-none min-w-[176px] rounded-xl border border-line bg-background px-3 py-2 text-caption dark:bg-surface">
      <p className="truncate font-semibold text-ink">{item.name}</p>
      {isDual ? (
        <div className="mt-1 space-y-0.5 tabular-nums">
          <TooltipRow
            color={LOCKED_CHART_COLORS.lavender}
            label={secondaryLabel}
            value={formatRupiah(item.secondaryValue ?? 0)}
          />
          <TooltipRow
            color={LOCKED_CHART_COLORS.periwinkle}
            label={primaryLabel}
            value={formatRupiah(item.value)}
          />
        </div>
      ) : (
        <p className="mt-0.5 font-semibold text-ink tabular-nums">
          {formatRupiah(item.value)}
          {item.count !== undefined && item.count > 0 && (
            <span className="font-normal text-muted"> · {item.count}×</span>
          )}
        </p>
      )}
    </div>
  );
}
