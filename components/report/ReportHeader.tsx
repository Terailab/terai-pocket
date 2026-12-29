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
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            Laporan {summary.monthLabel}
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-caption font-medium ring-1 ${mood.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${mood.dot}`} />
            {mood.label}
          </span>
        </div>
        <p className="mt-1 text-label text-muted">
          {mood.message}
        </p>
      </div>

      <div className="flex w-full items-center gap-2 sm:w-auto">
        <select
          value={selectedMonth}
          onChange={(e) => onSelectMonth(e.target.value)}
          aria-label="Pilih bulan laporan"
          className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-base font-medium text-ink transition focus:border-brand-500 focus:outline-none cursor-pointer sm:flex-none sm:text-label"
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
          aria-label="Unduh laporan CSV"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-label font-medium text-muted transition hover:bg-surface-muted hover:text-ink active:scale-[0.98] disabled:opacity-40 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>CSV</span>
        </button>
      </div>
    </div>
  );
}
