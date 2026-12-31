"use client";

import React from "react";
import type { SummarySnapshot } from "@/lib/schema";

interface BudgetProgressTrackProps {
  summary: SummarySnapshot;
}

export function BudgetProgressTrack({ summary }: BudgetProgressTrackProps) {
  if (summary.budgetBase <= 0) return null;

  const spentPercent = summary.spentPercent.toFixed(0);

  return (
    <div
      role="progressbar"
      aria-label="Pemakaian anggaran bulan ini"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(100, summary.spentPercent))}
      aria-valuetext={`${spentPercent}% terpakai dari ${summary.budgetBase}`}
      className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-summary-budget-track"
    >
      <div
        className="h-full rounded-full bg-summary-budget-fill transition-all duration-500"
        style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
      />
    </div>
  );
}
