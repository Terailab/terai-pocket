import type { PaymentMethod, Transaction } from "@/lib/schema";

export interface DailySeriesPoint {
  day: number;
  label: string;
  isoDate: string;
  income: number;
  expense: number;
  cumulativeExpense: number;
  idealBudgetPace: number;
}

export interface PaymentBreakdownItem {
  method: PaymentMethod;
  total: number;
  count: number;
  sharePercent: number;
  color: string;
}

export interface ReportInsights {
  dailySeries: DailySeriesPoint[];
  paymentBreakdown: PaymentBreakdownItem[];
  avgDailyExpense: number;
  biggestExpense: Transaction | null;
  busiestDay: { isoDate: string; label: string; total: number } | null;
  zeroSpendDays: number;
  activeDaysCount: number;
  incomeCount: number;
  expenseCount: number;
  savingsRatePercent: number | null;
}
