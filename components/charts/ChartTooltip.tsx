"use client";

import React from "react";
import { formatRupiah } from "@/lib/finance";
import type { CustomChartDatum } from "@/lib/charts";

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: CustomChartDatum }>;
  isDual?: boolean;
}

export function ChartTooltip({ active, payload, isDual }: ChartTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-xl border border-line bg-surface/95 px-3 py-2 text-caption shadow-float backdrop-blur">
      <p className="font-semibold text-ink">{item.name}</p>
      {isDual ? (
        <div className="mt-1 space-y-0.5 tabular-nums">
          <p className="text-brand-600 dark:text-brand-400">
            Masuk: <strong>{formatRupiah(item.secondaryValue ?? 0)}</strong>
          </p>
          <p className="text-ink">
            Keluar: <strong>{formatRupiah(item.value)}</strong>
          </p>
        </div>
      ) : (
        <p className="mt-0.5 font-semibold text-ink tabular-nums">
          {formatRupiah(item.value)}
          {item.count !== undefined && item.count > 0 && (
            <span className="font-normal text-muted">
              {" "}
              · {item.count}×
            </span>
          )}
        </p>
      )}
    </div>
  );
}
