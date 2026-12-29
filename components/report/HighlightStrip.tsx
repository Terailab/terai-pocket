"use client";

import React from "react";
import {
  CalendarCheck2,
  Flame,
  PiggyBank,
  Repeat,
  Sparkles,
} from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatDateId, formatRupiah } from "@/lib/finance";
import type { ReportInsights } from "@/lib/report";

interface HighlightStripProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
}

export function HighlightStrip({ summary, insights }: HighlightStripProps) {
  return (
    <div className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-caption font-medium text-muted">
          <Flame className="h-3.5 w-3.5 text-subtle" />
          Pengeluaran terbesar
        </div>
        <p className="mt-1.5 truncate text-body font-semibold text-ink">
          {insights.biggestExpense ? insights.biggestExpense.note : "Belum ada"}
        </p>
        <p className="mt-0.5 text-caption text-muted tabular-nums">
          {insights.biggestExpense
            ? `${formatRupiah(insights.biggestExpense.amount)} · ${formatDateId(insights.biggestExpense.occurredAt)}`
            : "—"}
        </p>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-caption font-medium text-muted">
          <CalendarCheck2 className="h-3.5 w-3.5 text-subtle" />
          Hari tanpa jajan
        </div>
        <p className="mt-1.5 text-body font-semibold text-ink tabular-nums">
          {insights.zeroSpendDays} dari {insights.activeDaysCount} hari
        </p>
        <p className="mt-0.5 text-caption text-muted">
          {insights.zeroSpendDays >= 5
            ? "Mantap, konsisten banget!"
            : "Lumayan, terus pertahankan"}
        </p>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-caption font-medium text-muted">
          <Repeat className="h-3.5 w-3.5 text-subtle" />
          Sering muncul
        </div>
        <p className="mt-1.5 text-label font-medium leading-snug text-ink">
          {summary.recurringHints[0]
            ? summary.recurringHints[0]
            : "Belum ada yang berulang"}
        </p>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-caption font-medium text-muted">
          {insights.savingsRatePercent !== null ? (
            <PiggyBank className="h-3.5 w-3.5 text-subtle" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-subtle" />
          )}
          {insights.savingsRatePercent !== null
            ? "Tersisa dari pemasukan"
            : "Tips cepat"}
        </div>
        <p className="mt-1.5 text-body font-semibold text-ink tabular-nums">
          {insights.savingsRatePercent !== null
            ? `${insights.savingsRatePercent}% tersimpan`
            : "Catat uang masuk"}
        </p>
        <p className="mt-0.5 truncate text-caption text-muted">
          {summary.adviceTips[1] ??
            summary.adviceTips[0] ??
            "Tetap santai dan terukur"}
        </p>
      </div>
    </div>
  );
}
