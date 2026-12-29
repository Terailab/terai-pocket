"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailySeriesPoint } from "@/lib/report";
import { FlowTooltip } from "./FlowTooltip";
import { shortAxisTick } from "./short-axis-tick";

export function DailyFlowChart({ dailySeries }: { dailySeries: DailySeriesPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={dailySeries}
        margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        barGap={2}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="var(--chart-grid)"
        />
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "var(--chart-tick)", fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tickFormatter={shortAxisTick}
          tick={{ fill: "var(--chart-tick)", fontSize: 12 }}
        />
        <Tooltip content={<FlowTooltip mode="daily" />} />
        <Bar
          dataKey="income"
          fill="#422AF8"
          radius={[5, 5, 0, 0]}
          maxBarSize={18}
        />
        <Bar
          dataKey="expense"
          fill="#fb7185"
          radius={[5, 5, 0, 0]}
          maxBarSize={18}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
