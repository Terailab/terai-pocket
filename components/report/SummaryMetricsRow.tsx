"use client";

import React from "react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatShortRupiah } from "@/lib/finance";
import type { ReportInsights } from "@/lib/report";

interface SummaryMetricsRowProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
}

export function SummaryMetricsRow({
  summary,
  insights,
}: SummaryMetricsRowProps) {
  return (
    <div className="mt-5 grid grid-cols-3 divide-x divide-zinc-100 border-t border-zinc-100 pt-4 dark:divide-zinc-800 dark:border-zinc-800">
      <div className="pr-2 sm:pr-4">
        <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          Uang masuk
        </span>
        <p className="mt-1 truncate text-[15px] font-semibold text-brand-600 tabular-nums sm:text-[18px] dark:text-[#9f91ff]">
          +{formatShortRupiah(summary.income)}
        </p>
        <span className="hidden text-[11px] text-zinc-400 sm:block dark:text-zinc-500">
          {insights.incomeCount} catatan
        </span>
      </div>

      <div className="px-2.5 sm:px-4">
        <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          Uang keluar
        </span>
        <p className="mt-1 truncate text-[15px] font-semibold text-zinc-900 tabular-nums sm:text-[18px] dark:text-zinc-100">
          -{formatShortRupiah(summary.expense)}
        </p>
        <span className="hidden text-[11px] text-zinc-400 tabular-nums sm:block dark:text-zinc-500">
          ~{formatShortRupiah(insights.avgDailyExpense)}/hari
        </span>
      </div>

      <div className="pl-2.5 sm:pl-4">
        <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          Jatah harian
        </span>
        <p className="mt-1 truncate text-[15px] font-semibold text-zinc-900 tabular-nums sm:text-[18px] dark:text-zinc-100">
          {formatShortRupiah(summary.dailySafeSpend)}
        </p>
        <span className="hidden text-[11px] text-zinc-400 sm:block dark:text-zinc-500">
          {summary.daysLeftInMonth} hari tersisa
        </span>
      </div>
    </div>
  );
}
