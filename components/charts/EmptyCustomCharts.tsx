"use client";

import React from "react";
import { CHART_IDEAS } from "./chart-ideas";

interface EmptyCustomChartsProps {
  onAskChatForChart: (prompt?: string) => void;
}

export function EmptyCustomCharts({ onAskChatForChart }: EmptyCustomChartsProps) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300/90 bg-white/70 p-4 dark:border-zinc-700 dark:bg-[#18181f]/70">
      <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
        Belum ada chart tambahan. Coba kirim salah satu contoh ini di Chat:
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {CHART_IDEAS.map((idea) => (
          <button
            key={idea}
            type="button"
            onClick={() => onAskChatForChart(idea)}
            className="rounded-full bg-white px-3 py-1 text-[12px] text-zinc-700 ring-1 ring-zinc-200 transition hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200 cursor-pointer dark:bg-zinc-800/80 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-brand-600/20 dark:hover:text-[#b4a9ff] dark:hover:ring-brand-500/40"
          >
            + {idea}
          </button>
        ))}
      </div>
    </div>
  );
}
