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

  const spentPercent = summary.spentPercent.toFixed(0);

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption">
        <span className="inline-flex items-center gap-1.5 text-muted">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${barColor}`}
          />
          Terpakai{" "}
          <strong className="font-semibold text-ink tabular-nums">
            {spentPercent}%
          </strong>
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted tabular-nums">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-0.5 rounded-full bg-ink/75"
          />
          Posisi hari ke-{summary.daysElapsed} ({summary.expectedSpendPercent}%)
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Pemakaian anggaran bulan ini"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(Math.min(100, summary.spentPercent))}
        aria-valuetext={`${spentPercent}% terpakai; posisi hari ini ${summary.expectedSpendPercent}%`}
        className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute bottom-0 top-0 w-0.5 bg-ink/75"
          style={{ left: `${Math.min(99, summary.expectedSpendPercent)}%` }}
        />
      </div>
    </div>
  );
}
