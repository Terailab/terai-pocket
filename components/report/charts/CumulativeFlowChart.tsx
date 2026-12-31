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
import type { MouseHandlerDataParam } from "recharts";
import type { DailySeriesPoint } from "@/lib/report";
import { resolveChartClickPoint } from "./flow-interactions";
import { FLOW_COLORS } from "./flow-colors";
import { FlowTooltip } from "./FlowTooltip";
import { shortAxisTick } from "./short-axis-tick";

interface CumulativeFlowChartProps {
  dailySeries: DailySeriesPoint[];
  budgetBase: number;
  onSelectDate: (isoDate: string) => void;
}

export function CumulativeFlowChart({
  dailySeries,
  budgetBase,
  onSelectDate,
}: CumulativeFlowChartProps) {
  const handleChartClick = (state: MouseHandlerDataParam) => {
    const point = resolveChartClickPoint(state, dailySeries);
    if (point) onSelectDate(point.isoDate);
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={dailySeries}
        margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        onClick={handleChartClick}
      >
        <defs>
          <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={FLOW_COLORS.cumulative}
              stopOpacity={0.4}
            />
            <stop
              offset="65%"
              stopColor={FLOW_COLORS.cumulative}
              stopOpacity={0.12}
            />
            <stop
              offset="100%"
              stopColor={FLOW_COLORS.cumulative}
              stopOpacity={0.02}
            />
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
          tick={{
            fill: "var(--chart-tick)",
            fontSize: 12,
            style: { fontVariantNumeric: "tabular-nums" },
          }}
          interval="preserveStartEnd"
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tickFormatter={shortAxisTick}
          tick={{
            fill: "var(--chart-tick)",
            fontSize: 12,
            style: { fontVariantNumeric: "tabular-nums" },
          }}
        />
        <Tooltip
          content={<FlowTooltip mode="cumulative" />}
          cursor={{
            stroke: "var(--chart-tick)",
            strokeWidth: 1,
            strokeDasharray: "3 3",
          }}
        />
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
          stroke={FLOW_COLORS.cumulative}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="url(#expenseFill)"
          activeDot={{
            r: 5,
            fill: FLOW_COLORS.cumulative,
            stroke: "var(--background)",
            strokeWidth: 2,
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
