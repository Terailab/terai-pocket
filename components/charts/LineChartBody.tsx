"use client";

import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CustomChartDatum } from "@/lib/charts";
import { ChartTooltip } from "./ChartTooltip";
import { shortTick } from "./short-tick";

interface LineChartBodyProps {
  data: CustomChartDatum[];
  isDual: boolean;
  accent: string;
}

export function LineChartBody({ data, isDual, accent }: LineChartBodyProps) {
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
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
            <Line
              type="monotone"
              dataKey="secondaryValue"
              stroke="#422AF8"
              strokeWidth={2.5}
              dot={{ r: 2.5 }}
            />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={isDual ? "#fb7185" : accent}
            strokeWidth={2.5}
            dot={{ r: 2.5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
