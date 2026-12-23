import type { PaymentMethod, SummarySnapshot, Transaction, TransactionCategory } from "./schema";
import { filterTransactionsByMonth, formatDateId, getDaysInMonth, getMonthKey, toIsoDate } from "./finance-engine";

export const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  "Tagihan & Kos": "#6366f1",
  "Makanan & Minuman": "#f97316",
  "Belanja": "#ec4899",
  "Transportasi": "#0ea5e9",
  "Hiburan": "#8b5cf6",
  "Kesehatan": "#14b8a6",
  "Pendidikan": "#eab308",
  "Gaji & Bonus": "#10b981",
  "Lainnya": "#64748b",
};

export const PAYMENT_COLORS: Record<PaymentMethod, string> = {
  QRIS: "#10b981",
  Transfer: "#6366f1",
  "E-Wallet": "#0ea5e9",
  Tunai: "#f59e0b",
  Debit: "#8b5cf6",
  "Kartu Kredit": "#ec4899",
  "Tidak diketahui": "#94a3b8",
};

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

export function buildReportInsights(
  transactions: Transaction[],
  summary: SummarySnapshot,
  referenceDateIso?: string,
): ReportInsights {
  const monthTxs = filterTransactionsByMonth(transactions, summary.monthKey);
  const confirmed = monthTxs.filter((tx) => tx.status === "confirmed");
  const totalDays = getDaysInMonth(summary.monthKey);

  const refIso = referenceDateIso ?? toIsoDate(new Date());
  const isCurrentMonth = summary.monthKey === getMonthKey(refIso);
  const maxDayToShow = isCurrentMonth
    ? Math.max(1, Math.min(Number(refIso.slice(8, 10)) || totalDays, totalDays))
    : totalDays;

  const dailyIncome = new Map<number, number>();
  const dailyExpense = new Map<number, number>();
  const paymentMap = new Map<PaymentMethod, { total: number; count: number }>();

  let biggestExpense: Transaction | null = null;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const tx of confirmed) {
    const day = Number(tx.occurredAt.slice(8, 10));
    if (tx.type === "income") {
      incomeCount += 1;
      if (day >= 1 && day <= totalDays) {
        dailyIncome.set(day, (dailyIncome.get(day) ?? 0) + tx.amount);
      }
    } else {
      expenseCount += 1;
      if (day >= 1 && day <= totalDays) {
        dailyExpense.set(day, (dailyExpense.get(day) ?? 0) + tx.amount);
      }

      if (!biggestExpense || tx.amount > biggestExpense.amount) {
        biggestExpense = tx;
      }

      const prevPay = paymentMap.get(tx.paymentMethod);
      if (prevPay) {
        prevPay.total += tx.amount;
        prevPay.count += 1;
      } else {
        paymentMap.set(tx.paymentMethod, { total: tx.amount, count: 1 });
      }
    }
  }

  let runningExpense = 0;
  let busiestDay: ReportInsights["busiestDay"] = null;
  let zeroSpendDays = 0;
  const dailySeries: DailySeriesPoint[] = [];

  for (let day = 1; day <= maxDayToShow; day += 1) {
    const dd = String(day).padStart(2, "0");
    const isoDate = `${summary.monthKey}-${dd}`;
    const inc = dailyIncome.get(day) ?? 0;
    const exp = dailyExpense.get(day) ?? 0;
    runningExpense += exp;

    if (exp === 0) {
      zeroSpendDays += 1;
    } else if (!busiestDay || exp > busiestDay.total) {
      busiestDay = {
        isoDate,
        label: formatDateId(isoDate),
        total: exp,
      };
    }

    const idealBudgetPace =
      summary.budgetBase > 0
        ? Math.round((summary.budgetBase * day) / totalDays)
        : 0;

    dailySeries.push({
      day,
      label: String(day),
      isoDate,
      income: inc,
      expense: exp,
      cumulativeExpense: runningExpense,
      idealBudgetPace,
    });
  }

  const paymentBreakdown: PaymentBreakdownItem[] = Array.from(paymentMap.entries())
    .map(([method, data]) => ({
      method,
      total: data.total,
      count: data.count,
      sharePercent: summary.expense > 0 ? (data.total / summary.expense) * 100 : 0,
      color: PAYMENT_COLORS[method] ?? "#64748b",
    }))
    .sort((a, b) => b.total - a.total);

  const activeDaysCount = maxDayToShow;
  const avgDailyExpense =
    activeDaysCount > 0 ? Math.round(summary.expense / activeDaysCount) : 0;

  const savingsRatePercent =
    summary.income > 0
      ? Math.round(((summary.income - summary.expense) / summary.income) * 100)
      : null;

  return {
    dailySeries,
    paymentBreakdown,
    avgDailyExpense,
    biggestExpense,
    busiestDay,
    zeroSpendDays,
    activeDaysCount,
    incomeCount,
    expenseCount,
    savingsRatePercent,
  };
}
