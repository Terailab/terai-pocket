import type { PaymentMethod, SummarySnapshot, Transaction } from "@/lib/schema";
import {
  filterTransactionsByMonth,
  formatDateId,
  getDaysInMonth,
  getMonthKey,
  toIsoDate,
} from "@/lib/finance";
import { isIncompleteExpense } from "./incomplete-expense";
import { PAYMENT_COLORS } from "./payment-colors";
import type {
  DailySeriesPoint,
  PaymentBreakdownItem,
  ReportInsights,
} from "./report-types";

export function buildReportInsights(
  transactions: Transaction[],
  summary: SummarySnapshot,
  referenceDateIso?: string,
): ReportInsights {
  const monthTxs = filterTransactionsByMonth(transactions, summary.monthKey);
  const confirmed = monthTxs.filter((tx) => tx.status === "confirmed");
  const incompleteExpenses = monthTxs.filter(isIncompleteExpense);
  const incompletePaymentTotal = incompleteExpenses.reduce(
    (sum, tx) => (tx.status === "confirmed" ? sum + tx.amount : sum),
    0,
  );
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

      if (!isIncompleteExpense(tx)) {
        const prevPay = paymentMap.get(tx.paymentMethod);
        if (prevPay) {
          prevPay.total += tx.amount;
          prevPay.count += 1;
        } else {
          paymentMap.set(tx.paymentMethod, { total: tx.amount, count: 1 });
        }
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

  if (incompleteExpenses.length > 0) {
    paymentBreakdown.push({
      method: "Tidak diketahui",
      total: incompletePaymentTotal,
      count: incompleteExpenses.length,
      sharePercent:
        summary.expense > 0
          ? (incompletePaymentTotal / summary.expense) * 100
          : 0,
      color: PAYMENT_COLORS["Tidak diketahui"],
    });
  }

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
