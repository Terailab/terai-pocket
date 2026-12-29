"use client";

import React from "react";
import type { SummarySnapshot } from "@/lib/schema";
import type { ReportInsights } from "@/lib/report";
import { CumulativeFlowChart } from "./CumulativeFlowChart";
import { DailyFlowChart } from "./DailyFlowChart";
import { FlowModeToggle } from "./FlowModeToggle";
import type { FlowMode } from "./types";

interface FlowChartCardProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
  flowMode: FlowMode;
  onChangeFlowMode: (mode: FlowMode) => void;
}

export function FlowChartCard({
  summary,
  insights,
  flowMode,
  onChangeFlowMode,
}: FlowChartCardProps) {
  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-[#18181f]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {flowMode === "cumulative"
              ? "Jejak pengeluaran bulan ini"
              : "Keluar masuk per hari"}
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
            {flowMode === "cumulative"
              ? "Bandingkan garis ungu dengan garis putus-putus batas ideal"
              : "Lihat tanggal mana yang paling ramai dan paling tenang"}
          </p>
        </div>

        <FlowModeToggle flowMode={flowMode} onChange={onChangeFlowMode} />
      </div>

      <div className="mt-4 h-[230px] w-full">
        {insights.dailySeries.length === 0 ? (
          <div className="flex h-full items-center justify-center text-[13px] text-zinc-400">
            Belum ada data untuk digambar.
          </div>
        ) : flowMode === "cumulative" ? (
          <CumulativeFlowChart
            dailySeries={insights.dailySeries}
            budgetBase={summary.budgetBase}
          />
        ) : (
          <DailyFlowChart dailySeries={insights.dailySeries} />
        )}
      </div>
    </div>
  );
}
