"use client";

import React from "react";
import { Download } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import type { MoodMeta } from "./mood-meta";

interface ReportHeaderProps {
  summary: SummarySnapshot;
  mood: MoodMeta;
  canExport: boolean;
  onExportCsv: () => void;
}

export function ReportHeader({
  summary,
  mood,
  canExport,
  onExportCsv,
}: ReportHeaderProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h1 className="text-[20px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[24px]">
            Laporan {summary.monthLabel}
          </h1>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium leading-none ring-1 ${mood.pill}`}
          >
            <span className={`h-1 w-1 rounded-full ${mood.dot}`} />
            {mood.label}
          </span>
        </div>
        <p className="mt-1.5 max-w-xl text-caption leading-relaxed text-muted sm:text-label">
          {mood.message}
        </p>
      </div>

      <button
        type="button"
        onClick={onExportCsv}
        disabled={!canExport}
        aria-label="Unduh laporan CSV"
        title="Unduh laporan CSV"
        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-line bg-transparent px-2.5 text-caption font-medium text-muted transition hover:border-line-strong hover:bg-surface hover:text-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" />
        <span>CSV</span>
      </button>
    </div>
  );
}
