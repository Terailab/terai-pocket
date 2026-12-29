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
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Chart pilihanmu
          </h2>
          <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
            Tambahkan atau ubah grafik sendiri cukup lewat tab Chat
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAskChatForChart()}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-brand-600 ring-1 ring-brand-200 transition hover:bg-brand-50 cursor-pointer dark:bg-[#18181f] dark:text-[#b4a9ff] dark:ring-brand-500/40 dark:hover:bg-brand-600/20"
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
