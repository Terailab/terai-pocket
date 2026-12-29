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
    <div className="mt-5 grid grid-cols-2 divide-x divide-line border-t border-line pt-4">
      <div className="pr-3 sm:pr-4">
        <span className="block text-caption font-medium text-muted">
          Uang masuk
        </span>
        <p className="mt-1 truncate text-base font-semibold text-success tabular-nums sm:text-lg">
          +{formatShortRupiah(summary.income)}
        </p>
        <span className="block text-caption text-subtle">
          {insights.incomeCount} catatan
        </span>
      </div>

      <div className="pl-3 sm:pl-4">
        <span className="block text-caption font-medium text-muted">
          Uang keluar
        </span>
        <p className="mt-1 truncate text-base font-semibold text-ink tabular-nums sm:text-lg">
          −{formatShortRupiah(summary.expense)}
        </p>
        <span className="block text-caption text-subtle tabular-nums">
          ~{formatShortRupiah(insights.avgDailyExpense)}/hari
        </span>
      </div>
    </div>
  );
}
