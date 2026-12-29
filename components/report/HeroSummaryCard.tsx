"use client";

import React from "react";
import { Pencil } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import type { ReportInsights } from "@/lib/report";
import { BudgetProgressTrack } from "./BudgetProgressTrack";
import type { MoodMeta } from "./mood-meta";
import { SummaryMetricsRow } from "./SummaryMetricsRow";

interface HeroSummaryCardProps {
  summary: SummarySnapshot;
  mood: MoodMeta;
  insights: ReportInsights;
  onOpenBudgetEditor: () => void;
}

export function HeroSummaryCard({
  summary,
  mood,
  insights,
  onOpenBudgetEditor,
}: HeroSummaryCardProps) {
  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#18181f]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Sisa anggaran {summary.monthLabel}
          </span>
          <p
            className={`mt-1 text-[30px] font-semibold leading-none tracking-tight tabular-nums sm:text-[38px] ${
              summary.remainingBudget < 0
                ? "text-rose-600 dark:text-rose-400"
                : "text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {formatRupiah(summary.remainingBudget)}
          </p>
          <p className="mt-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
            {summary.budgetSource === "manual"
              ? `Dari target manual ${formatRupiah(summary.budgetBase)}`
              : summary.budgetSource === "income"
                ? `Mengikuti total uang masuk (${formatRupiah(summary.budgetBase)})`
                : "Anggaran belum diatur — catat uang masuk atau atur target"}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenBudgetEditor}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 cursor-pointer dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:border-brand-500/50 dark:hover:bg-brand-600/20 dark:hover:text-[#b4a9ff]"
        >
          <Pencil className="h-3 w-3" />
          Ubah target
        </button>
      </div>

      <BudgetProgressTrack summary={summary} barColor={mood.barColor} />
      <SummaryMetricsRow summary={summary} insights={insights} />
    </div>
  );
}
