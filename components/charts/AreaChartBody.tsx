"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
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

interface AreaChartBodyProps {
  data: CustomChartDatum[];
  isDual: boolean;
  series: CustomChartSeries[];
  activeFilters: CustomChartActiveFilters;
  chartId: string;
  onSelectDatum: (datum: CustomChartDatum) => void;
}

export function AreaChartBody({
  data,
  isDual,
  series,
  activeFilters,
  chartId,
  onSelectDatum,
}: AreaChartBodyProps) {
  const safeId = chartId.replace(/[^a-zA-Z0-9]/g, "");
  const primaryGradId = `custom-area-${safeId}-value`;
  const secondaryGradId = `custom-area-${safeId}-secondary`;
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
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
            onClick={handleChartClick}
          >
            <defs>
              <linearGradient id={primaryGradId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={LOCKED_CHART_COLORS.periwinkle}
                  stopOpacity={0.28}
                />
                <stop
                  offset="100%"
                  stopColor={LOCKED_CHART_COLORS.periwinkle}
                  stopOpacity={0.02}
                />
              </linearGradient>
              <linearGradient id={secondaryGradId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={LOCKED_CHART_COLORS.lavender}
                  stopOpacity={0.22}
                />
                <stop
                  offset="100%"
                  stopColor={LOCKED_CHART_COLORS.lavender}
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
              <Area
                type="monotone"
                dataKey="secondaryValue"
                stroke={LOCKED_CHART_COLORS.lavender}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={`url(#${secondaryGradId})`}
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
            <Area
              type="monotone"
              dataKey="value"
              stroke={LOCKED_CHART_COLORS.periwinkle}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={`url(#${primaryGradId})`}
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
          </AreaChart>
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
