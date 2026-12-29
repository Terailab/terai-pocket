"use client";

import React from "react";
import { formatDateId, formatRupiah } from "@/lib/finance";
import type { CustomTooltipPayloadItem, FlowMode } from "./types";

interface FlowTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  mode: FlowMode;
}

export function FlowTooltip({ active, payload, mode }: FlowTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2.5 text-[12px] shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-[#18181f]/95">
      <p className="font-semibold text-zinc-900 dark:text-zinc-100">
        {formatDateId(point.isoDate)}
      </p>
      <div className="mt-1.5 space-y-1">
        {mode === "cumulative" ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                Total keluar
              </span>
              <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                {formatRupiah(point.cumulativeExpense)}
              </span>
            </div>
            {point.idealBudgetPace > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                  <span className="h-0.5 w-2.5 rounded-full bg-zinc-400" />
                  Batas ideal
                </span>
                <span className="font-medium text-zinc-600 tabular-nums dark:text-zinc-300">
                  {formatRupiah(point.idealBudgetPace)}
                </span>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                Masuk
              </span>
              <span className="font-semibold text-brand-600 tabular-nums dark:text-[#9f91ff]">
                {formatRupiah(point.income)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                Keluar
              </span>
              <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                {formatRupiah(point.expense)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
