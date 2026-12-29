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
    <div className="px-3 pb-2 pt-0.5 sm:px-6 sm:pb-2.5 sm:pt-0">
      <button
        type="button"
        onClick={onOpenReport}
        aria-label="Lihat detail laporan"
        className="mx-auto block w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-200/85 bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-brand-200 active:scale-[0.995] cursor-pointer dark:border-zinc-800 dark:bg-[#18181f] dark:hover:border-brand-500/40"
      >
        <div className="flex items-center justify-between gap-3 px-3.5 py-2 sm:px-4 sm:py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-medium leading-tight text-zinc-500 dark:text-zinc-400">
                Sisa anggaran
              </span>
              {summary.draftCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold leading-none text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  {summary.draftCount} cek
                </span>
              )}
            </div>
            <p
              className={`mt-0.5 truncate text-[16px] font-bold leading-tight tracking-tight tabular-nums sm:text-[17px] ${
                summary.remainingBudget < 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-zinc-900 dark:text-zinc-100"
              }`}
            >
              {formatShortRupiah(summary.remainingBudget)}
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none ring-1 tabular-nums sm:text-[12px] ${paceMeta.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${paceMeta.dot}`} />
            {paceMeta.label}
          </span>
        </div>

        {summary.budgetBase > 0 && (
          <div className="relative h-[3px] w-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className={`h-full transition-all duration-500 ${paceMeta.bar}`}
              style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
            />
            <div
              className="absolute bottom-0 top-0 w-0.5 bg-zinc-900/45 dark:bg-white/60"
              style={{ left: `${Math.min(99, summary.expectedSpendPercent)}%` }}
              title={`Posisi hari ini: ${summary.expectedSpendPercent}% bulan berjalan`}
            />
          </div>
        )}
      </button>
    </div>
  );
}
