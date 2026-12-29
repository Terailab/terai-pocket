"use client";

import React from "react";
import { MessageCirclePlus } from "lucide-react";
import { ChartCard } from "./ChartCard";
import { EmptyCustomCharts } from "./EmptyCustomCharts";
import type { CustomChartGridProps } from "./types";

export function CustomChartGrid({
  charts,
  transactions,
  selectedMonth,
  todayIso,
  onChangeType,
  onRemoveChart,
  onAskChatForChart,
}: CustomChartGridProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-body font-semibold tracking-tight text-ink">
            Chart pilihanmu
          </h2>
          <p className="text-caption text-muted">
            Tambahkan atau ubah grafik sendiri cukup lewat tab Chat
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAskChatForChart()}
          className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-caption font-medium text-brand-600 ring-1 ring-brand-200 transition hover:bg-brand-soft cursor-pointer dark:text-brand-300 dark:ring-brand-500/40"
        >
          <MessageCirclePlus className="h-3.5 w-3.5" />
          Minta chart lewat Chat
        </button>
      </div>

      {charts.length === 0 ? (
        <EmptyCustomCharts onAskChatForChart={onAskChatForChart} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {charts.map((chart) => (
            <ChartCard
              key={chart.id}
              chart={chart}
              transactions={transactions}
              selectedMonth={selectedMonth}
              todayIso={todayIso}
              onChangeType={onChangeType}
              onRemoveChart={onRemoveChart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
