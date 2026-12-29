"use client";

import React from "react";
import { Download } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import type { MoodMeta } from "./mood-meta";

interface ReportHeaderProps {
  summary: SummarySnapshot;
  mood: MoodMeta;
  selectedMonth: string;
  monthOptions: Array<{ key: string; label: string }>;
  canExport: boolean;
  onSelectMonth: (monthKey: string) => void;
  onExportCsv: () => void;
}

export function ReportHeader({
  summary,
  mood,
  selectedMonth,
  monthOptions,
  canExport,
  onSelectMonth,
  onExportCsv,
}: ReportHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[19px] font-semibold tracking-tight text-zinc-900 sm:text-[22px] dark:text-zinc-100">
            Laporan {summary.monthLabel}
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ${mood.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${mood.dot}`} />
            {mood.label}
          </span>
        </div>
        <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
          {mood.message}
        </p>
      </div>

      <div className="flex w-full items-center gap-2 sm:w-auto">
        <select
          value={selectedMonth}
          onChange={(e) => onSelectMonth(e.target.value)}
          aria-label="Pilih bulan laporan"
          className="min-h-[40px] flex-1 rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 focus:border-brand-600 focus:outline-none cursor-pointer sm:flex-none dark:border-zinc-800 dark:bg-[#18181f] dark:text-zinc-200"
        >
          {monthOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onExportCsv}
          disabled={!canExport}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 transition hover:bg-zinc-50 active:scale-[0.98] disabled:opacity-40 cursor-pointer dark:border-zinc-800 dark:bg-[#18181f] dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Unduh CSV</span>
        </button>
      </div>
    </div>
  );
}
