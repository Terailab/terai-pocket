"use client";

import React from "react";
import { CHART_IDEAS } from "./chart-ideas";

interface EmptyCustomChartsProps {
  onAskChatForChart: (prompt?: string) => void;
}

export function EmptyCustomCharts({ onAskChatForChart }: EmptyCustomChartsProps) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-surface/70 p-4">
      <p className="text-caption text-muted">
        Belum ada chart tambahan. Coba kirim salah satu contoh ini di Chat:
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {CHART_IDEAS.map((idea) => (
          <button
            key={idea}
            type="button"
            onClick={() => onAskChatForChart(idea)}
            className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 py-1.5 text-caption text-ink ring-1 ring-line transition hover:bg-brand-soft hover:text-brand-700 hover:ring-brand-200 cursor-pointer dark:hover:text-brand-300 dark:hover:ring-brand-500/40"
          >
            + {idea}
          </button>
        ))}
      </div>
    </div>
  );
}
