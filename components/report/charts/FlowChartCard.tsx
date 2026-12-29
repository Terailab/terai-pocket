"use client";

import React from "react";
import { ChartEmptyState } from "@/components/charts/ChartEmptyState";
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
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-body font-semibold tracking-tight text-ink">
            {flowMode === "cumulative"
              ? "Jejak pengeluaran bulan ini"
              : "Keluar masuk per hari"}
          </h2>
          <p className="mt-0.5 text-caption text-muted">
            {flowMode === "cumulative"
              ? "Bandingkan garis ungu dengan garis putus-putus batas ideal"
              : "Lihat tanggal mana yang paling ramai dan paling tenang"}
          </p>
        </div>

        <FlowModeToggle flowMode={flowMode} onChange={onChangeFlowMode} />
      </div>

      <div className="mt-4 h-[230px] w-full">
        {summary.confirmedCount === 0 ? (
          <ChartEmptyState
            className="h-full"
            title="Belum ada transaksi terkonfirmasi"
            hint={
              summary.draftCount > 0
                ? "Selesaikan catatan yang perlu dicek lewat Chat agar grafik terisi."
                : "Catat pemasukan atau pengeluaran lewat Chat untuk melihat alurnya di sini."
            }
          />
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
