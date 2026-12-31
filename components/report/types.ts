import type {
  CustomChartConfig,
  CustomChartType,
  PaymentMethod,
  SummarySnapshot,
  Transaction,
  TransactionCategory,
  TransactionStatus,
  TransactionType,
} from "@/lib/schema";

export interface ReportDrawerTableProps {
  transactions: Transaction[];
  customCharts: CustomChartConfig[];
  summary: SummarySnapshot;
  todayIso: string;
  monthOptions: Array<{ key: string; label: string }>;
  selectedMonth: string;
  manualBudget?: number;
  onSelectMonth: (monthKey: string) => void;
  onUpdateManualBudget: (budget: number | undefined) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  onChangeCustomChartType: (id: string, nextType: CustomChartType) => void;
  onRemoveCustomChart: (id: string) => void;
  onMoveCustomChart: (id: string, direction: "up" | "down") => void;
  onTogglePinCustomChart: (id: string) => void;
  onAskChatForChart: (prompt?: string) => void;
  onOpenChat: () => void;
}

export interface EditDraftState {
  occurredAt: string;
  type: TransactionType;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  note: string;
  amount: string;
  status: TransactionStatus;
}

export type StatusFilter = "all" | TransactionStatus;

export interface TransactionGroup {
  dateIso: string;
  label: string;
  expenseTotal: number;
  items: Transaction[];
}

export type EditDraftSetter = React.Dispatch<React.SetStateAction<EditDraftState | null>>;
