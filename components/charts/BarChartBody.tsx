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
import type { CustomChartDatum } from "@/lib/charts";
import { ChartTooltip } from "./ChartTooltip";
import { shortTick } from "./short-tick";

interface BarChartBodyProps {
  data: CustomChartDatum[];
  isDual: boolean;
  accent: string;
}

export function BarChartBody({ data, isDual, accent }: BarChartBodyProps) {
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--chart-tick)", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={shortTick}
            tick={{ fill: "var(--chart-tick)", fontSize: 12 }}
          />
          <Tooltip content={<ChartTooltip isDual={isDual} />} />
          {isDual && (
            <Bar
              dataKey="secondaryValue"
              fill="#422AF8"
              radius={[5, 5, 0, 0]}
              maxBarSize={22}
            />
          )}
          <Bar
            dataKey="value"
            fill={isDual ? "#fb7185" : accent}
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          >
            {!isDual &&
              data.map((entry, idx) => (
                <Cell key={`${entry.name}-${idx}`} fill={entry.color} />
              ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
