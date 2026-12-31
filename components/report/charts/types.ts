import type { SummarySnapshot, TransactionCategory } from "@/lib/schema";
import type { DailySeriesPoint, ReportInsights } from "@/lib/report";

export interface ReportChartsProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  activeDate: string;
  onSelectDate: (isoDate: string) => void;
  activeMethod: string;
  onSelectMethod: (method: string) => void;
}

export type FlowMode = "cumulative" | "daily";

export interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: DailySeriesPoint;
}

export interface DonutTooltipPayloadItem {
  payload?: {
    category: TransactionCategory;
    total: number;
    sharePercent: number;
    count: number;
    color: string;
  };
}
