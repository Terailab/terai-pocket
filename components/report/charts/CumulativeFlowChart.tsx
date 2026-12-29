"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailySeriesPoint } from "@/lib/report";
import { FlowTooltip } from "./FlowTooltip";
import { shortAxisTick } from "./short-axis-tick";

interface CumulativeFlowChartProps {
  dailySeries: DailySeriesPoint[];
  budgetBase: number;
}

export function CumulativeFlowChart({
  dailySeries,
  budgetBase,
}: CumulativeFlowChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={dailySeries}
        margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
      >
        <defs>
          <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#422AF8" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#422AF8" stopOpacity={0.02} />
          </linearGradient>
        </defs>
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
          interval="preserveStartEnd"
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tickFormatter={shortAxisTick}
          tick={{ fill: "var(--chart-tick)", fontSize: 12 }}
        />
        <Tooltip content={<FlowTooltip mode="cumulative" />} />
        {budgetBase > 0 && (
          <Line
            type="monotone"
            dataKey="idealBudgetPace"
            stroke="var(--chart-tick)"
            strokeWidth={1.5}
            strokeDasharray="5 5"
            dot={false}
            activeDot={false}
          />
        )}
        <Area
          type="monotone"
          dataKey="cumulativeExpense"
          stroke="#422AF8"
          strokeWidth={2.5}
          fill="url(#expenseFill)"
          activeDot={{
            r: 5,
            fill: "#422AF8",
            stroke: "var(--surface)",
            strokeWidth: 2,
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
