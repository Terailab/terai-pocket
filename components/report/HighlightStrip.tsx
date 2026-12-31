"use client";

import React from "react";
import type { SummarySnapshot } from "@/lib/schema";
import type { ReportInsights } from "@/lib/report";
import { buildInsightItems } from "@/lib/report/insight-items";

interface HighlightStripProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
}

export function HighlightStrip({ summary, insights }: HighlightStripProps) {
  const items = buildInsightItems(summary, insights);

  return (
    <div className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-2xl border border-[#E4E4E7] dark:border-[#26262C] bg-[#FAFAFA] dark:bg-[#121214] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.id} className="p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl ${item.tintClass}`}
              >
                <Icon className={`h-3.5 w-3.5 ${item.iconClass}`} />
              </span>
              <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">
                {item.label}
              </span>
            </div>
            <p className="mt-2.5 text-[18px] font-semibold leading-tight tracking-tight tabular-nums text-ink">
              {item.highlight}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{item.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
