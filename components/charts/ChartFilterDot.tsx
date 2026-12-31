"use client";

import React from "react";
import type { DotItemDotProps } from "recharts";
import {
  isChartDatumActive,
  type CustomChartActiveFilters,
  type CustomChartDatum,
} from "@/lib/charts";

interface ChartFilterDotProps extends DotItemDotProps {
  activeFilters: CustomChartActiveFilters;
  color: string;
}

export function ChartFilterDot({
  cx,
  cy,
  payload,
  activeFilters,
  color,
}: ChartFilterDotProps) {
  const datum = payload as CustomChartDatum | undefined;
  if (
    typeof cx !== "number" ||
    typeof cy !== "number" ||
    !datum ||
    !isChartDatumActive(datum, activeFilters)
  ) {
    return null;
  }

  return (
    <circle
      cx={cx}
      cy={cy}
      r={4}
      fill={color}
      stroke="var(--background)"
      strokeWidth={2}
    />
  );
}
