"use client";

import React from "react";
import { formatRupiah } from "@/lib/finance";
import { CategoryIcon } from "./CategoryIcon";
import { formatSharePercent } from "./format-share-percent";
import type { DonutTooltipPayloadItem } from "./types";

interface DonutTooltipProps {
  active?: boolean;
  payload?: DonutTooltipPayloadItem[];
}

export function DonutTooltip({ active, payload }: DonutTooltipProps) {
  if (!active || !payload || !payload[0]?.payload) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-line bg-background px-3 py-2 text-caption shadow-card dark:bg-surface">
      <div className="flex items-center gap-1.5 font-semibold text-ink">
        <CategoryIcon category={item.category} size="sm" />
        {item.category}
      </div>
      <p className="mt-1 font-semibold text-ink tabular-nums">
        {formatRupiah(item.total)}{" "}
        <span className="font-normal text-muted">
          ({formatSharePercent(item.sharePercent)} · {item.count}×)
        </span>
      </p>
    </div>
  );
}
