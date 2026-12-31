"use client";

import React, { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { ChartEmptyState } from "@/components/charts/ChartEmptyState";
import { formatShortRupiah } from "@/lib/finance";
import type { SummarySnapshot } from "@/lib/schema";
import type { ReportInsights } from "@/lib/report";
import { CumulativeFlowChart } from "./CumulativeFlowChart";
import { DailyFlowChart } from "./DailyFlowChart";
import { FLOW_COLORS } from "./flow-colors";
import { computeSpikeCap } from "./flow-scale";
import { FlowModeToggle } from "./FlowModeToggle";
import type { FlowMode } from "./types";

interface FlowChartCardProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
  flowMode: FlowMode;
  onChangeFlowMode: (mode: FlowMode) => void;
  activeDate: string;
  onSelectDate: (isoDate: string) => void;
}

export function FlowChartCard({
  summary,
  insights,
  flowMode,
  onChangeFlowMode,
  activeDate,
  onSelectDate,
}: FlowChartCardProps) {
  const [hideSpikes, setHideSpikes] = useState(false);

  const dailyValues = useMemo(
    () =>
      insights.dailySeries.flatMap((point) => [point.income, point.expense]),
    [insights.dailySeries],
  );
  const spikeCap = useMemo(() => computeSpikeCap(dailyValues), [dailyValues]);
  const hasSpikes = useMemo(
    () => spikeCap > 0 && dailyValues.some((value) => value > spikeCap),
    [dailyValues, spikeCap],
  );
  const spikesHidden = hideSpikes && hasSpikes;
  const dailyTarget =
    summary.budgetBase > 0
      ? Math.round(summary.budgetBase / summary.totalDaysInMonth)
      : 0;

  return (
    <div className="rounded-[20px] border border-line bg-background p-4 sm:p-5 dark:bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-body font-semibold tracking-tight text-ink">
            {flowMode === "cumulative"
              ? "Jejak pengeluaran bulan ini"
              : "Keluar masuk per hari"}
          </h2>
          <p className="mt-0.5 text-caption text-muted">
            {flowMode === "cumulative"
              ? "Bandingkan garis ungu dengan batas ideal. Ketuk titik untuk menyaring tanggal"
              : "Temukan hari paling ramai; ketuk batang untuk menyaring tanggal"}
          </p>
        </div>

        <FlowModeToggle flowMode={flowMode} onChange={onChangeFlowMode} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        {flowMode === "daily" && (
          <button
            type="button"
            aria-pressed={spikesHidden}
            disabled={!hasSpikes}
            onClick={() => setHideSpikes((current) => !current)}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-caption font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
              spikesHidden
                ? "border-ink bg-ink text-background"
                : "border-line bg-transparent text-muted hover:border-line-strong hover:text-ink"
            }`}
          >
            {spikesHidden ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            {spikesHidden ? "Tampilkan lonjakan" : "Sembunyikan lonjakan"}
          </button>
        )}

        <div className="ml-auto flex items-center gap-3 whitespace-nowrap text-caption text-muted">
          {flowMode === "cumulative" ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-0.5 w-4 rounded-full"
                  style={{ backgroundColor: FLOW_COLORS.cumulative }}
                />
                Total keluar
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block w-4 border-t border-dashed"
                  style={{ borderTopColor: "var(--chart-tick)" }}
                />
                Batas ideal
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{ backgroundColor: FLOW_COLORS.income }}
                />
                Masuk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{ backgroundColor: FLOW_COLORS.expense }}
                />
                Keluar
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 h-[230px] w-full cursor-pointer touch-pan-y tabular-nums">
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
            onSelectDate={onSelectDate}
          />
        ) : (
          <DailyFlowChart
            dailySeries={insights.dailySeries}
            hideSpikes={spikesHidden}
            spikeCap={spikeCap}
            dailyTarget={dailyTarget}
            activeDate={activeDate}
            onSelectDate={onSelectDate}
          />
        )}
      </div>

      {flowMode === "daily" && spikesHidden && (
        <p className="mt-2 text-caption text-subtle">
          Batang di atas {formatShortRupiah(spikeCap)} dipotong agar hari kecil
          tetap terbaca.
        </p>
      )}
    </div>
  );
}
