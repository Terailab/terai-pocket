"use client";

import type { SummarySnapshot } from "@/lib/schema";
import { formatShortRupiah } from "@/lib/finance";
import type { PaceMeta } from "./types";

interface MiniSummaryCardProps {
  summary: SummarySnapshot;
  paceMeta: PaceMeta;
  onOpenReport: () => void;
}

export function MiniSummaryCard({
  summary,
  paceMeta,
  onOpenReport,
}: MiniSummaryCardProps) {
  return (
    <div className="px-3 pb-1.5 sm:px-6 sm:pb-2.5">
      <button
        type="button"
        onClick={onOpenReport}
        aria-label="Lihat detail laporan"
        className="mx-auto block w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-background text-left shadow-card transition hover:border-brand-300 active:scale-[0.995] cursor-pointer"
      >
        <div className="flex min-h-11 items-center justify-between gap-2 px-3 py-1.5 sm:gap-3 sm:px-4 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-1.5 sm:block">
            <span className="shrink-0 text-caption font-medium leading-tight text-muted">
              <span className="sm:hidden">Sisa</span>
              <span className="hidden sm:inline">Sisa anggaran</span>
            </span>
            {summary.draftCount > 0 && (
              <span className="hidden items-center rounded-full bg-warning-soft px-1.5 py-0.5 text-caption font-semibold leading-none text-warning ring-1 ring-warning-border sm:inline-flex">
                {summary.draftCount} cek
              </span>
            )}
            <p
              className={`min-w-0 truncate text-base font-bold leading-tight tracking-tight tabular-nums sm:mt-0.5 sm:text-lg ${
                summary.remainingBudget < 0 ? "text-danger" : "text-ink"
              }`}
            >
              {formatShortRupiah(summary.remainingBudget)}
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-medium leading-none ring-1 tabular-nums ${paceMeta.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${paceMeta.dot}`} />
            {paceMeta.label}
          </span>
        </div>

        {summary.budgetBase > 0 && (
          <div className="relative h-[3px] w-full bg-surface-muted">
            <div
              className={`h-full transition-all duration-500 ${paceMeta.bar}`}
              style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
            />
            <div
              className="absolute bottom-0 top-0 w-0.5 bg-ink/45 dark:bg-white/60"
              style={{ left: `${Math.min(99, summary.expectedSpendPercent)}%` }}
              title={`Posisi hari ini: ${summary.expectedSpendPercent}% bulan berjalan`}
            />
          </div>
        )}
      </button>
    </div>
  );
}
