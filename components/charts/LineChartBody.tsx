"use client";

import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MouseHandlerDataParam } from "recharts";
import {
  LOCKED_CHART_COLORS,
  type CustomChartActiveFilters,
  type CustomChartDatum,
} from "@/lib/charts";
import type { CustomChartSeries } from "@/lib/schema";
import { ChartFilterDot } from "./ChartFilterDot";
import { ChartSeriesLegend } from "./ChartSeriesLegend";
import { ChartTooltip } from "./ChartTooltip";
import { formatChartAxisLabel, resolveChartDatum } from "./chart-interactions";
import { shortTick } from "./short-tick";

interface LineChartBodyProps {
  data: CustomChartDatum[];
  isDual: boolean;
  series: CustomChartSeries[];
  activeFilters: CustomChartActiveFilters;
  onSelectDatum: (datum: CustomChartDatum) => void;
}

export function LineChartBody({
  data,
  isDual,
  series,
  activeFilters,
  onSelectDatum,
}: LineChartBodyProps) {
  const average =
    data.length > 0
      ? data.reduce((sum, item) => sum + item.value, 0) / data.length
      : 0;

  const handleChartClick = (state: MouseHandlerDataParam) => {
    const datum = resolveChartDatum(state, data);
    if (datum?.filter) onSelectDatum(datum);
  };

  return (
    <div>
      <ChartSeriesLegend isDual={isDual} series={series} />
      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
            onClick={handleChartClick}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--chart-grid)"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              tickFormatter={(value, index) =>
                formatChartAxisLabel(String(value), index)
              }
              tick={{
                fill: "var(--chart-tick)",
                fontSize: 11,
                style: { fontVariantNumeric: "tabular-nums" },
              }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={40}
              tickFormatter={shortTick}
              tick={{
                fill: "var(--chart-tick)",
                fontSize: 11,
                style: { fontVariantNumeric: "tabular-nums" },
              }}
            />
            <Tooltip
              content={<ChartTooltip isDual={isDual} series={series} />}
              cursor={{
                stroke: "var(--chart-tick)",
                strokeWidth: 1,
                strokeDasharray: "3 3",
              }}
            />
            {average > 0 && (
              <ReferenceLine
                y={average}
                ifOverflow="extendDomain"
                stroke={LOCKED_CHART_COLORS.golden}
                strokeDasharray="4 4"
                strokeOpacity={0.9}
                strokeWidth={1}
              />
            )}
            {isDual && (
              <Line
                type="monotone"
                dataKey="secondaryValue"
                stroke={LOCKED_CHART_COLORS.lavender}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={(props) => (
                  <ChartFilterDot
                    {...props}
                    activeFilters={activeFilters}
                    color={LOCKED_CHART_COLORS.lavender}
                  />
                )}
                activeDot={{
                  r: 4.5,
                  fill: LOCKED_CHART_COLORS.lavender,
                  stroke: "var(--background)",
                  strokeWidth: 2,
                }}
              />
            )}
            <Line
              type="monotone"
              dataKey="value"
              stroke={LOCKED_CHART_COLORS.periwinkle}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              dot={(props) => (
                <ChartFilterDot
                  {...props}
                  activeFilters={activeFilters}
                  color={LOCKED_CHART_COLORS.periwinkle}
                />
              )}
              activeDot={{
                r: 4.5,
                fill: LOCKED_CHART_COLORS.periwinkle,
                stroke: "var(--background)",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <span className="sr-only">
        Saring transaksi dengan mengetuk titik grafik. Saringan aktif:{" "}
        {activeFilters.date !== "all"
          ? activeFilters.date
          : activeFilters.category !== "all"
            ? activeFilters.category
            : activeFilters.paymentMethod !== "all"
              ? activeFilters.paymentMethod
              : activeFilters.search || "tidak ada"}
      </span>
    </div>
  );
}
