"use client";

import React from "react";
import { formatRupiah } from "@/lib/finance";
import type { DonutTooltipPayloadItem } from "./types";

interface DonutTooltipProps {
  active?: boolean;
  payload?: DonutTooltipPayloadItem[];
}

export function DonutTooltip({ active, payload }: DonutTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-line bg-surface/95 px-3 py-2 text-caption shadow-float backdrop-blur">
      <div className="flex items-center gap-1.5 font-semibold text-ink">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        {item.category}
      </div>
      <p className="mt-1 font-semibold text-ink tabular-nums">
        {formatRupiah(item.total)}{" "}
        <span className="font-normal text-muted">
          ({item.sharePercent.toFixed(0)}% · {item.count}×)
        </span>
      </p>
    </div>
  );
}
