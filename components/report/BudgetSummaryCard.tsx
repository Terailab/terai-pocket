"use client";

import React from "react";
import { Pencil } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import { BudgetProgressTrack } from "./BudgetProgressTrack";

interface BudgetSummaryCardProps {
  summary: SummarySnapshot;
  onOpenBudgetEditor: () => void;
}

export function BudgetSummaryCard({
  summary,
  onOpenBudgetEditor,
}: BudgetSummaryCardProps) {
  const spentPercent = summary.spentPercent.toFixed(0);
  const subtext =
    summary.budgetBase > 0
      ? `Terpakai ${spentPercent}% dari ${formatRupiah(summary.budgetBase)}`
      : "Anggaran belum diatur";

  return (
    <div className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-[24px] border border-summary-budget-border bg-summary-budget p-3.5 sm:p-5">
      <div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <span className="whitespace-nowrap text-[clamp(9px,2.8vw,11px)] font-bold uppercase leading-none tracking-[0.04em] text-summary-budget-muted sm:text-caption sm:tracking-[0.08em]">
          Sisa anggaran
        </span>
        <button
          type="button"
          onClick={onOpenBudgetEditor}
          className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full px-1.5 py-1 text-caption font-semibold text-summary-budget-muted transition hover:bg-summary-budget-track hover:text-summary-budget-text active:scale-[0.98] cursor-pointer sm:min-h-9 sm:px-2"
        >
          <Pencil className="h-3 w-3" />
          Ubah target
        </button>
      </div>

      <p
        className={`mt-2 text-2xl font-bold leading-none tracking-tight tabular-nums sm:text-[28px] ${
          summary.remainingBudget < 0
            ? "text-summary-budget-negative"
            : "text-summary-budget-text"
        }`}
      >
        {formatRupiah(summary.remainingBudget)}
      </p>
      <p className="mt-2 text-caption leading-snug text-summary-budget-muted tabular-nums">
        {subtext}
      </p>
      <BudgetProgressTrack summary={summary} />
    </div>
  );
}
