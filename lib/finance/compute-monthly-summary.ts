import type {
  CategoryBreakdownItem,
  SummarySnapshot,
  Transaction,
  TransactionCategory,
} from "@/lib/schema";
import { detectAnomalies } from "./detect-anomalies";
import { detectRecurringHints } from "./detect-recurring-hints";
import { filterTransactionsByMonth } from "./filter-transactions-by-month";
import { formatMonthLabel } from "./format-month-label";
import { generateCashflowAdvice } from "./generate-cashflow-advice";
import { getDaysInMonth } from "./get-days-in-month";
import { getMonthKey } from "./get-month-key";
import { toIsoDate } from "./to-iso-date";

export function computeMonthlySummary(
  transactions: Transaction[],
  monthKey: string,
  manualBudget?: number,
  referenceDateIso?: string,
): SummarySnapshot {
  const monthTxs = filterTransactionsByMonth(transactions, monthKey);
  const confirmed = monthTxs.filter((tx) => tx.status === "confirmed");
  const draftCount = monthTxs.length - confirmed.length;

  let income = 0;
  let expense = 0;
  const catMap = new Map<TransactionCategory, { total: number; count: number }>();

  for (const tx of confirmed) {
    if (tx.type === "income") {
      income += tx.amount;
    } else {
      expense += tx.amount;
      const existing = catMap.get(tx.category);
      if (existing) {
        existing.total += tx.amount;
        existing.count += 1;
      } else {
        catMap.set(tx.category, { total: tx.amount, count: 1 });
      }
    }
  }

  const net = income - expense;
  const hasManualBudget = typeof manualBudget === "number" && manualBudget > 0;
  const budgetBase = hasManualBudget ? manualBudget : income;
  const budgetSource: SummarySnapshot["budgetSource"] = hasManualBudget
    ? "manual"
    : income > 0
      ? "income"
      : "none";

  const remainingBudget = budgetBase - expense;
  const totalDaysInMonth = getDaysInMonth(monthKey);

  const refIso = referenceDateIso ?? toIsoDate(new Date());
  const currentMonthKey = getMonthKey(refIso);

  let daysElapsed = totalDaysInMonth;
  let daysLeftInMonth = 1;
  if (monthKey === currentMonthKey) {
    const dayOfMonth = Number(refIso.slice(8, 10)) || 1;
    daysElapsed = Math.max(1, Math.min(dayOfMonth, totalDaysInMonth));
    daysLeftInMonth = Math.max(1, totalDaysInMonth - daysElapsed + 1);
  } else if (monthKey > currentMonthKey) {
    daysElapsed = 1;
    daysLeftInMonth = totalDaysInMonth;
  }

  const dailySafeSpend =
    budgetBase > 0 && remainingBudget > 0
      ? Math.floor(remainingBudget / daysLeftInMonth)
      : 0;

  const spentPercent = budgetBase > 0 ? (expense / budgetBase) * 100 : 0;
  const expectedSpendPercent = Math.round((daysElapsed / totalDaysInMonth) * 100);

  let paceStatus: SummarySnapshot["paceStatus"] = "belum_ada_anggaran";
  if (budgetBase > 0) {
    if (remainingBudget < 0) {
      paceStatus = "defisit";
    } else if (spentPercent > expectedSpendPercent + 10) {
      paceStatus = "waspada";
    } else {
      paceStatus = "aman";
    }
  }

  const categoryBreakdown: CategoryBreakdownItem[] = Array.from(catMap.entries())
    .map(([category, data]) => ({
      category,
      total: data.total,
      count: data.count,
      sharePercent: expense > 0 ? (data.total / expense) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const topCategory = categoryBreakdown[0] ?? null;
  const expenseTxs = confirmed.filter((tx) => tx.type === "expense");
  const anomalies = detectAnomalies(categoryBreakdown, budgetBase, expense);
  const recurringHints = detectRecurringHints(expenseTxs);
  const adviceTips = generateCashflowAdvice({
    budgetBase,
    remainingBudget,
    dailySafeSpend,
    daysLeftInMonth,
    spentPercent,
    expectedSpendPercent,
    topCategory,
    recurringHints,
    paceStatus,
  });

  return {
    monthKey,
    monthLabel: formatMonthLabel(monthKey),
    income,
    expense,
    net,
    budgetBase,
    budgetSource,
    remainingBudget,
    spentPercent: Math.round(spentPercent * 10) / 10,
    expectedSpendPercent,
    dailySafeSpend,
    daysElapsed,
    daysLeftInMonth,
    totalDaysInMonth,
    paceStatus,
    draftCount,
    confirmedCount: confirmed.length,
    categoryBreakdown,
    topCategory,
    anomalies,
    recurringHints,
    adviceTips,
  };
}
