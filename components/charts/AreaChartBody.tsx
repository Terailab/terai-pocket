"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CustomChartDatum } from "@/lib/charts";
import { ChartTooltip } from "./ChartTooltip";
import { shortTick } from "./short-tick";

interface AreaChartBodyProps {
  data: CustomChartDatum[];
  isDual: boolean;
  accent: string;
  chartId: string;
}

export function AreaChartBody({
  data,
  isDual,
  accent,
  chartId,
}: AreaChartBodyProps) {
  const gradId = `custom-area-${chartId.replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDual ? "#fb7185" : accent} stopOpacity={0.28} />
              <stop offset="100%" stopColor={isDual ? "#fb7185" : accent} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={shortTick}
            tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
          />
          <Tooltip content={<ChartTooltip isDual={isDual} />} />
          {isDual && (
            <Area
              type="monotone"
              dataKey="secondaryValue"
              stroke="#422AF8"
              strokeWidth={2}
              fill="#422AF8"
              fillOpacity={0.12}
            />
          )}
          <Area
            type="monotone"
            dataKey="value"
            stroke={isDual ? "#fb7185" : accent}
            strokeWidth={2.5}
            fill={`url(#${gradId})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
