import type { CustomChartConfig, CustomChartType, Transaction } from "@/lib/schema";
import type { CustomChartActiveFilters, CustomChartFilter } from "@/lib/charts";

export interface CustomChartGridProps {
  charts: CustomChartConfig[];
  transactions: Transaction[];
  selectedMonth: string;
  todayIso: string;
  activeFilters: CustomChartActiveFilters;
  onChangeType: (id: string, nextType: CustomChartType) => void;
  onRemoveChart: (id: string) => void;
  onMoveChart: (id: string, direction: "up" | "down") => void;
  onTogglePinChart: (id: string) => void;
  onAskChatForChart: (prompt?: string) => void;
  onSelectFilter: (filter: CustomChartFilter) => void;
}
