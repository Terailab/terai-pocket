"use client";

import React from "react";
import { ChartColumn, ChartLine, ChartPie, type LucideIcon } from "lucide-react";
import { CHART_IDEAS, type ChartIdeaType } from "./chart-ideas";

const CHART_IDEA_ICONS: Record<ChartIdeaType, LucideIcon> = {
  bar: ChartColumn,
  line: ChartLine,
  donut: ChartPie,
};

interface EmptyCustomChartsProps {
  onAskChatForChart: (prompt?: string) => void;
}

export function EmptyCustomCharts({ onAskChatForChart }: EmptyCustomChartsProps) {
  return (
    <div className="rounded-2xl border border-line bg-[#FAFAFA] p-4 dark:bg-[#121214]">
      <p className="text-caption text-muted">
        Belum ada chart tersimpan. Pilih preset untuk membuka Chat dengan prompt
        siap kirim:
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        {CHART_IDEAS.map((idea) => {
          const Icon = CHART_IDEA_ICONS[idea.chartType];
          return (
            <button
              key={idea.id}
              type="button"
              onClick={() => onAskChatForChart(idea.prompt)}
              className="group flex min-h-11 items-center gap-2 rounded-xl border border-line bg-background px-2.5 py-2 text-left transition-colors hover:border-line-strong hover:bg-surface-muted/60 cursor-pointer dark:bg-[#121214] dark:hover:bg-[#1C1C20]"
            >
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] border border-line bg-surface-muted/60 text-muted transition-colors group-hover:text-ink dark:bg-[#18181B]"
              >
                <Icon className="h-3 w-3" strokeWidth={2.2} />
              </span>
              <span className="min-w-0 text-caption font-medium leading-tight text-ink">
                {idea.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
