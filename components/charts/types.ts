import type {
  CustomChartConfig,
  CustomChartType,
  Transaction,
} from "@/lib/schema";

export interface CustomChartGridProps {
  charts: CustomChartConfig[];
  transactions: Transaction[];
  selectedMonth: string;
  todayIso: string;
  onChangeType: (id: string, nextType: CustomChartType) => void;
  onRemoveChart: (id: string) => void;
  onAskChatForChart: (prompt?: string) => void;
}
