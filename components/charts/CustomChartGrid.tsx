"use client";

import React from "react";
import {
  ArrowDown,
  ArrowUp,
  MessageCirclePlus,
  Pin,
  X,
} from "lucide-react";
import { CustomChartCard } from "./CustomChartCard";
import { EmptyCustomCharts } from "./EmptyCustomCharts";
import type { CustomChartGridProps } from "./types";

export function CustomChartGrid({
  charts,
  transactions,
  selectedMonth,
  todayIso,
  activeFilters,
  onChangeType,
  onRemoveChart,
  onMoveChart,
  onTogglePinChart,
  onAskChatForChart,
  onSelectFilter,
}: CustomChartGridProps) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-body font-semibold tracking-tight text-ink">
            Chart pilihanmu
          </h2>
          <p className="mt-0.5 text-caption text-muted">
            Buat visualisasi kustom dari percakapanmu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAskChatForChart()}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-[#C5B4F5]/15 px-3 text-caption font-medium text-ink transition hover:bg-[#C5B4F5]/25 active:scale-[0.98] cursor-pointer"
        >
          <MessageCirclePlus className="h-3.5 w-3.5" />
          Minta chart lewat Chat
        </button>
      </div>

      {charts.length > 0 && (
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
          {charts.map((chart, index) => (
            <div
              key={chart.id}
              className="flex shrink-0 items-center gap-1 rounded-xl border border-line bg-[#FAFAFA] py-1 pl-2.5 pr-1 dark:bg-[#121214]"
            >
              <span className="max-w-[9rem] truncate text-caption font-medium text-ink">
                {chart.title}
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onMoveChart(chart.id, "up")}
                  disabled={index === 0}
                  title="Naikkan urutan"
                  aria-label={`Naikkan urutan ${chart.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveChart(chart.id, "down")}
                  disabled={index === charts.length - 1}
                  title="Turunkan urutan"
                  aria-label={`Turunkan urutan ${chart.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePinChart(chart.id)}
                  aria-pressed={Boolean(chart.pinned)}
                  title={chart.pinned ? "Lepas sematan" : "Sematkan di atas"}
                  aria-label={
                    chart.pinned
                      ? `Lepas sematan ${chart.title}`
                      : `Sematkan ${chart.title}`
                  }
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-surface-muted cursor-pointer ${
                    chart.pinned ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  <Pin
                    className={`h-3.5 w-3.5 ${chart.pinned ? "fill-current" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveChart(chart.id)}
                  title="Hapus chart"
                  aria-label={`Hapus chart ${chart.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-danger-soft hover:text-danger cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {charts.length === 0 ? (
        <EmptyCustomCharts onAskChatForChart={onAskChatForChart} />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {charts.map((chart) => (
            <CustomChartCard
              key={chart.id}
              chart={chart}
              transactions={transactions}
              selectedMonth={selectedMonth}
              todayIso={todayIso}
              activeFilters={activeFilters}
              onChangeType={onChangeType}
              onSelectDatum={(datum) => {
                if (datum.filter) onSelectFilter(datum.filter);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
