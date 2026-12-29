"use client";

import React, { useState } from "react";
import { CategoryDonutCard } from "./CategoryDonutCard";
import { FlowChartCard } from "./FlowChartCard";
import { PaymentBreakdownCard } from "./PaymentBreakdownCard";
import type { FlowMode, ReportChartsProps } from "./types";

export function ReportCharts({
  summary,
  insights,
  activeCategory,
  onSelectCategory,
}: ReportChartsProps) {
  const [flowMode, setFlowMode] = useState<FlowMode>("cumulative");

  return (
    <div className="space-y-4">
      <FlowChartCard
        summary={summary}
        insights={insights}
        flowMode={flowMode}
        onChangeFlowMode={setFlowMode}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <CategoryDonutCard
          summary={summary}
          activeCategory={activeCategory}
          onSelectCategory={onSelectCategory}
        />
        <PaymentBreakdownCard items={insights.paymentBreakdown} />
      </div>
    </div>
  );
}
