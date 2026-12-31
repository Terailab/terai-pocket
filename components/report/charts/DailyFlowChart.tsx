"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

interface DailyFlowChartProps {
  dailySeries: DailySeriesPoint[];
  hideSpikes: boolean;
  spikeCap: number;
  dailyTarget: number;
  activeDate: string;
  onSelectDate: (isoDate: string) => void;
}

export function DailyFlowChart({
  dailySeries,
  hideSpikes,
  spikeCap,
  dailyTarget,
  activeDate,
  onSelectDate,
}: DailyFlowChartProps) {
  const chartData = dailySeries.map((point) => ({
    ...point,
    plotIncome:
      hideSpikes && spikeCap > 0 && point.income > spikeCap
        ? spikeCap
        : point.income,
    plotExpense:
      hideSpikes && spikeCap > 0 && point.expense > spikeCap
        ? spikeCap
        : point.expense,
  }));

  const handleChartClick = (state: MouseHandlerDataParam) => {
    const point = resolveChartClickPoint(state, dailySeries);
    if (point) onSelectDate(point.isoDate);
  };

  const opacityForDate = (isoDate: string) =>
    activeDate !== "all" && activeDate !== isoDate ? 0.25 : 1;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={chartData}
        margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        barGap={2}
        onClick={handleChartClick}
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
          tick={{
            fill: "var(--chart-tick)",
            fontSize: 12,
            style: { fontVariantNumeric: "tabular-nums" },
          }}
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
          content={<FlowTooltip mode="daily" dailyTarget={dailyTarget} />}
          cursor={{ fill: "var(--chart-grid)", fillOpacity: 0.45 }}
        />
        <Bar
          dataKey="plotIncome"
          fill={FLOW_COLORS.income}
          radius={[5, 5, 0, 0]}
          maxBarSize={18}
          minPointSize={(value) =>
            typeof value === "number" && value > 0 ? 2 : 0
          }
        >
          {chartData.map((entry) => (
            <Cell
              key={`${entry.isoDate}-income`}
              fill={FLOW_COLORS.income}
              opacity={opacityForDate(entry.isoDate)}
            />
          ))}
        </Bar>
        <Bar
          dataKey="plotExpense"
          fill={FLOW_COLORS.expense}
          radius={[5, 5, 0, 0]}
          maxBarSize={18}
          minPointSize={(value) =>
            typeof value === "number" && value > 0 ? 2 : 0
          }
        >
          {chartData.map((entry) => (
            <Cell
              key={`${entry.isoDate}-expense`}
              fill={FLOW_COLORS.expense}
              opacity={opacityForDate(entry.isoDate)}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
