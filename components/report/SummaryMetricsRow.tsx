"use client";

import React from "react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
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
    <div className="relative mt-5 grid grid-cols-2 border-t border-summary-divider pt-4">
      <div className="min-w-0 pr-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-summary-income-bg text-summary-income-text"
          >
            <ArrowDownLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
          </span>
          <span className="min-w-0 truncate text-caption font-semibold text-summary-hero-muted">
            Uang masuk
          </span>
        </div>
        <p className="mt-2 text-sm font-bold leading-tight tracking-tight text-summary-income-value tabular-nums sm:text-lg">
          +{formatRupiah(summary.income)}
        </p>
        <p className="mt-1 text-caption leading-snug text-summary-hero-muted">
          {insights.incomeCount} catatan
        </p>
      </div>

      <div className="min-w-0 border-l border-summary-divider pl-3 sm:pl-4">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-summary-expense-bg text-summary-expense-text"
          >
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.6} />
          </span>
          <span className="min-w-0 truncate text-caption font-semibold text-summary-hero-muted">
            Uang keluar
          </span>
        </div>
        <p className="mt-2 text-sm font-bold leading-tight tracking-tight text-summary-expense-value tabular-nums sm:text-lg">
          −{formatRupiah(summary.expense)}
        </p>
        <p className="mt-1 text-caption leading-snug text-summary-hero-muted tabular-nums">
          ~{formatRupiah(insights.avgDailyExpense)}/hari
        </p>
      </div>
    </div>
  );
}
