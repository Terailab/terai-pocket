import type { CustomChartConfig, Transaction } from "@/lib/schema";
import { filterTransactionsByMonth } from "@/lib/finance";
import { buildExpenseByCategoryData } from "./build-expense-by-category-data";
import { buildExpenseByPaymentData } from "./build-expense-by-payment-data";
import { buildExpenseDailyData } from "./build-expense-daily-data";
import { buildExpenseWeeklyData } from "./build-expense-weekly-data";
import { buildIncomeVsExpenseDailyData } from "./build-income-vs-expense-daily-data";
import { buildTopExpensesData } from "./build-top-expenses-data";
import type { CustomChartDatum } from "./chart-types";

export function computeCustomChartData(
  config: CustomChartConfig,
  transactions: Transaction[],
  monthKey: string,
  referenceDateIso?: string,
): CustomChartDatum[] {
  const monthTxs = filterTransactionsByMonth(transactions, monthKey).filter(
    (tx) => tx.status === "confirmed" && tx.amount > 0,
  );

  const scopedExpenses = monthTxs.filter((tx) => {
    if (tx.type !== "expense") return false;
    if (config.categoryFilter && tx.category !== config.categoryFilter) {
      return false;
    }
    return true;
  });

  const primaryColor = config.color ?? "#6D28D9";

  switch (config.metric) {
    case "expense_by_category":
      return buildExpenseByCategoryData(scopedExpenses, config.limit);
    case "expense_by_payment":
      return buildExpenseByPaymentData(scopedExpenses, config.limit);
    case "expense_daily":
      return buildExpenseDailyData(
        scopedExpenses,
        monthKey,
        primaryColor,
        referenceDateIso,
      );
    case "expense_weekly":
      return buildExpenseWeeklyData(scopedExpenses, monthKey);
    case "income_vs_expense_daily":
      return buildIncomeVsExpenseDailyData(
        monthTxs,
        monthKey,
        primaryColor,
        config.categoryFilter,
        referenceDateIso,
      );
    case "top_expenses":
      return buildTopExpensesData(scopedExpenses, config.limit);
  }
}
