"use client";

import React from "react";
import type { CustomChartConfig } from "@/lib/schema";
import type {
  CustomChartActiveFilters,
  CustomChartDatum,
} from "@/lib/charts";
import { ChartEmptyState } from "./ChartEmptyState";
import { AreaChartBody } from "./AreaChartBody";
import { BarChartBody } from "./BarChartBody";
import { DonutChartBody } from "./DonutChartBody";
import { LineChartBody } from "./LineChartBody";

interface ChartBodyProps {
  chart: CustomChartConfig;
  data: CustomChartDatum[];
  activeFilters: CustomChartActiveFilters;
  onSelectDatum: (datum: CustomChartDatum) => void;
}

export function ChartBody({
  chart,
  data,
  activeFilters,
  onSelectDatum,
}: ChartBodyProps) {
  const nonZeroTotal = data.reduce(
    (sum, item) => sum + item.value + (item.secondaryValue ?? 0),
    0,
  );
  if (data.length === 0 || nonZeroTotal === 0) {
    return (
      <ChartEmptyState
        className="h-[200px]"
        title="Belum ada data untuk grafik ini"
        hint="Coba ganti bulan, filter kategori, atau tipe grafik."
      />
    );
  }

  const isDual = chart.meta.metric === "income_vs_expense_daily";

  if (chart.type === "donut") {
    return (
      <DonutChartBody
        data={data}
        activeFilters={activeFilters}
        onSelectDatum={onSelectDatum}
      />
    );
  }
  if (chart.type === "line") {
    return (
      <LineChartBody
        data={data}
        isDual={isDual}
        series={chart.series}
        activeFilters={activeFilters}
        onSelectDatum={onSelectDatum}
      />
    );
  }
  if (chart.type === "area") {
    return (
      <AreaChartBody
        data={data}
        isDual={isDual}
        series={chart.series}
        activeFilters={activeFilters}
        chartId={chart.id}
        onSelectDatum={onSelectDatum}
      />
    );
  }
  return (
    <BarChartBody
      data={data}
      isDual={isDual}
      series={chart.series}
      activeFilters={activeFilters}
      onSelectDatum={onSelectDatum}
    />
  );
}
