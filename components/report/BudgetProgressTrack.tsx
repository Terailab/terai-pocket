"use client";

import React from "react";
import type { SummarySnapshot } from "@/lib/schema";

interface BudgetProgressTrackProps {
  summary: SummarySnapshot;
  barColor: string;
}

export function BudgetProgressTrack({
  summary,
  barColor,
}: BudgetProgressTrackProps) {
  if (summary.budgetBase <= 0) return null;

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <span className="text-zinc-600 dark:text-zinc-400">
          Terpakai{" "}
          <strong className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
            {summary.spentPercent.toFixed(0)}%
          </strong>
        </span>
        <span className="text-zinc-500 tabular-nums dark:text-zinc-400">
          Posisi hari ke-{summary.daysElapsed} ({summary.expectedSpendPercent}%)
        </span>
      </div>

      <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-zinc-900/75 dark:bg-white/75"
          style={{ left: `${Math.min(99, summary.expectedSpendPercent)}%` }}
          title={`Posisi hari ini: ${summary.expectedSpendPercent}% bulan berjalan`}
        />
      </div>
    </div>
  );
}
