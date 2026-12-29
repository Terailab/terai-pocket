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
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2 text-[12px] shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-[#18181f]/95">
      <p className="font-semibold text-zinc-900 dark:text-zinc-100">{item.name}</p>
      {isDual ? (
        <div className="mt-1 space-y-0.5 tabular-nums">
          <p className="text-brand-600 dark:text-[#9f91ff]">
            Masuk: <strong>{formatRupiah(item.secondaryValue ?? 0)}</strong>
          </p>
          <p className="text-zinc-800 dark:text-zinc-200">
            Keluar: <strong>{formatRupiah(item.value)}</strong>
          </p>
        </div>
      ) : (
        <p className="mt-0.5 font-semibold text-zinc-800 tabular-nums dark:text-zinc-200">
          {formatRupiah(item.value)}
          {item.count !== undefined && item.count > 0 && (
            <span className="font-normal text-zinc-500 dark:text-zinc-400">
              {" "}
              · {item.count}×
            </span>
          )}
        </p>
      )}
    </div>
  );
}
