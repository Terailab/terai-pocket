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
import {
  hasActiveChartFilter,
  isChartDatumActive,
  LOCKED_CHART_COLORS,
  type CustomChartActiveFilters,
  type CustomChartDatum,
} from "@/lib/charts";
import type { CustomChartSeries } from "@/lib/schema";
import { ChartSeriesLegend } from "./ChartSeriesLegend";
import { ChartTooltip } from "./ChartTooltip";
import { formatChartAxisLabel, resolveChartDatum } from "./chart-interactions";
import { shortTick } from "./short-tick";

interface BarChartBodyProps {
  data: CustomChartDatum[];
  isDual: boolean;
  series: CustomChartSeries[];
  activeFilters: CustomChartActiveFilters;
  onSelectDatum: (datum: CustomChartDatum) => void;
}

export function BarChartBody({
  data,
  isDual,
  series,
  activeFilters,
  onSelectDatum,
}: BarChartBodyProps) {
  const hasActiveFilter = hasActiveChartFilter(activeFilters);
  const compactNumeric = data.every((item) => /^\d+$/.test(item.name));
  const showDatumList = !compactNumeric;

  const handleChartClick = (state: MouseHandlerDataParam) => {
    const datum = resolveChartDatum(state, data);
    if (datum?.filter) onSelectDatum(datum);
  };

  const opacityFor = (datum: CustomChartDatum) => {
    if (!hasActiveFilter) return 1;
    return isChartDatumActive(datum, activeFilters) ? 1 : 0.32;
  };

  return (
    <div>
      <div className="h-[188px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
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
              cursor={{ fill: "var(--chart-grid)", fillOpacity: 0.35 }}
            />
            {isDual && (
              <Bar
                dataKey="secondaryValue"
                fill={LOCKED_CHART_COLORS.lavender}
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
              >
                {data.map((entry, idx) => (
                  <Cell
                    key={`${entry.name}-secondary-${idx}`}
                    fill={LOCKED_CHART_COLORS.lavender}
                    opacity={opacityFor(entry)}
                  />
                ))}
              </Bar>
            )}
            <Bar
              dataKey="value"
              fill={LOCKED_CHART_COLORS.periwinkle}
              radius={[4, 4, 0, 0]}
              maxBarSize={isDual ? 18 : 30}
            >
              {!isDual &&
                data.map((entry, idx) => (
                  <Cell
                    key={`${entry.name}-${idx}`}
                    fill={entry.color}
                    opacity={opacityFor(entry)}
                  />
                ))}
              {isDual &&
                data.map((entry, idx) => (
                  <Cell
                    key={`${entry.name}-value-${idx}`}
                    fill={LOCKED_CHART_COLORS.periwinkle}
                    opacity={opacityFor(entry)}
                  />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {isDual && (
        <div className="mt-1.5">
          <ChartSeriesLegend isDual series={series} />
        </div>
      )}

      {showDatumList && (
        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
          {data.map((entry, idx) => {
            const selected = isChartDatumActive(entry, activeFilters);
            const dimmed = hasActiveFilter && !selected;
            return (
              <li key={`${entry.name}-${idx}`} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    if (entry.filter) onSelectDatum(entry);
                  }}
                  title={entry.name}
                  className={`flex min-h-8 w-full min-w-0 items-center gap-1.5 rounded-lg px-1 text-left text-caption transition hover:bg-surface-muted/60 cursor-pointer ${
                    dimmed ? "opacity-45" : "opacity-100"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="w-3 shrink-0 text-right text-subtle tabular-nums">
                    {formatChartAxisLabel(entry.name, idx)}
                  </span>
                  <span
                    className={`min-w-0 truncate ${
                      selected ? "font-semibold text-ink" : "text-muted"
                    }`}
                  >
                    {entry.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
