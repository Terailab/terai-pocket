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
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-caption font-medium uppercase tracking-wider text-muted">
            Sisa anggaran {summary.monthLabel}
          </span>
          <p
            className={`mt-1 text-[30px] font-semibold leading-none tracking-tight tabular-nums sm:text-[38px] ${
              summary.remainingBudget < 0
                ? "text-danger"
                : "text-ink"
            }`}
          >
            {formatRupiah(summary.remainingBudget)}
          </p>
          <p className="mt-1.5 text-caption text-muted">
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
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface-muted px-3 py-1.5 text-caption font-medium text-ink transition hover:border-brand-300 hover:bg-brand-soft hover:text-brand-700 cursor-pointer dark:hover:border-brand-500/50 dark:hover:text-brand-300"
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
