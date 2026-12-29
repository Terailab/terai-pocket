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
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2 text-[12px] shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-[#18181f]/95">
      <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        {item.category}
      </div>
      <p className="mt-1 font-semibold text-zinc-800 tabular-nums dark:text-zinc-200">
        {formatRupiah(item.total)}{" "}
        <span className="font-normal text-zinc-500 dark:text-zinc-400">
          ({item.sharePercent.toFixed(0)}% · {item.count}×)
        </span>
      </p>
    </div>
  );
}
