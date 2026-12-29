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
    <div className="grid grid-cols-1 divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200/90 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#18181f]">
      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <Flame className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          Pengeluaran terbesar
        </div>
        <p className="mt-1.5 truncate text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
          {insights.biggestExpense ? insights.biggestExpense.note : "Belum ada"}
        </p>
        <p className="mt-0.5 text-[12px] text-zinc-500 tabular-nums dark:text-zinc-400">
          {insights.biggestExpense
            ? `${formatRupiah(insights.biggestExpense.amount)} · ${formatDateId(insights.biggestExpense.occurredAt)}`
            : "—"}
        </p>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <CalendarCheck2 className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          Hari tanpa jajan
        </div>
        <p className="mt-1.5 text-[14px] font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
          {insights.zeroSpendDays} dari {insights.activeDaysCount} hari
        </p>
        <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
          {insights.zeroSpendDays >= 5
            ? "Mantap, konsisten banget!"
            : "Lumayan, terus pertahankan"}
        </p>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <Repeat className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          Sering muncul
        </div>
        <p className="mt-1.5 text-[13px] font-medium leading-snug text-zinc-800 dark:text-zinc-200">
          {summary.recurringHints[0]
            ? summary.recurringHints[0]
            : "Belum ada yang berulang"}
        </p>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          {insights.savingsRatePercent !== null ? (
            <PiggyBank className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          )}
          {insights.savingsRatePercent !== null
            ? "Tersisa dari pemasukan"
            : "Tips cepat"}
        </div>
        <p className="mt-1.5 text-[14px] font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
          {insights.savingsRatePercent !== null
            ? `${insights.savingsRatePercent}% tersimpan`
            : "Catat uang masuk"}
        </p>
        <p className="mt-0.5 truncate text-[12px] text-zinc-500 dark:text-zinc-400">
          {summary.adviceTips[1] ??
            summary.adviceTips[0] ??
            "Tetap santai dan terukur"}
        </p>
      </div>
    </div>
  );
}
