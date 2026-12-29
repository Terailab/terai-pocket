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
    <div className="rounded-xl border border-line bg-surface/95 px-3 py-2.5 text-caption shadow-float backdrop-blur">
      <p className="font-semibold text-ink">
        {formatDateId(point.isoDate)}
      </p>
      <div className="mt-1.5 space-y-1">
        {mode === "cumulative" ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                Total keluar
              </span>
              <span className="font-semibold text-ink tabular-nums">
                {formatRupiah(point.cumulativeExpense)}
              </span>
            </div>
            {point.idealBudgetPace > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <span className="h-0.5 w-2.5 rounded-full bg-line-strong" />
                  Batas ideal
                </span>
                <span className="font-medium text-ink tabular-nums">
                  {formatRupiah(point.idealBudgetPace)}
                </span>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                Masuk
              </span>
              <span className="font-semibold text-brand-600 tabular-nums dark:text-brand-400">
                {formatRupiah(point.income)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full bg-danger" />
                Keluar
              </span>
              <span className="font-semibold text-ink tabular-nums">
                {formatRupiah(point.expense)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
