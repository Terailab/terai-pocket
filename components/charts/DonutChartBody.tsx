"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatShortRupiah } from "@/lib/finance";
import type { CustomChartDatum } from "@/lib/charts";
import { ChartTooltip } from "./ChartTooltip";

export function DonutChartBody({ data }: { data: CustomChartDatum[] }) {
  const donutData = data.filter((d) => d.value > 0);

  return (
    <div className="flex flex-col items-center gap-3 sm:h-[200px] sm:flex-row">
      <div className="relative h-[160px] w-[160px] shrink-0 sm:h-[180px] sm:w-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={donutData}
              dataKey="value"
              nameKey="name"
              innerRadius={52}
              outerRadius={76}
              paddingAngle={2.5}
              cornerRadius={5}
              stroke="none"
            >
              {donutData.map((entry, idx) => (
                <Cell key={`${entry.name}-${idx}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] text-zinc-400">Total</span>
          <span className="text-[13px] font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
            {formatShortRupiah(donutData.reduce((s, d) => s + d.value, 0))}
          </span>
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-1 overflow-y-auto max-h-[175px] pr-1">
        {donutData.map((d, idx) => (
          <div
            key={`${d.name}-${idx}`}
            className="flex items-center justify-between gap-2 text-[11px]"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="truncate text-zinc-700 dark:text-zinc-300">
                {d.name}
              </span>
            </span>
            <span className="shrink-0 font-medium text-zinc-800 tabular-nums dark:text-zinc-100">
              {formatShortRupiah(d.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
