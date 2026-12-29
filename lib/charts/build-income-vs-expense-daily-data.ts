import type { Transaction, TransactionCategory } from "@/lib/schema";
import { getDaysInMonth, getMaxDayToShow } from "@/lib/finance";
import type { CustomChartDatum } from "./chart-types";

export function buildIncomeVsExpenseDailyData(
  monthTxs: Transaction[],
  monthKey: string,
  primaryColor: string,
  categoryFilter?: TransactionCategory,
  referenceDateIso?: string,
): CustomChartDatum[] {
  const totalDays = getDaysInMonth(monthKey);
  const maxDay = getMaxDayToShow(monthKey, referenceDateIso);

  const incMap = new Map<number, number>();
  const expMap = new Map<number, number>();

  for (const tx of monthTxs) {
    const d = Number(tx.occurredAt.slice(8, 10));
    if (d < 1 || d > totalDays) continue;
    if (tx.type === "income") {
      incMap.set(d, (incMap.get(d) ?? 0) + tx.amount);
    } else if (!categoryFilter || tx.category === categoryFilter) {
      expMap.set(d, (expMap.get(d) ?? 0) + tx.amount);
    }
  }

  const result: CustomChartDatum[] = [];
  for (let d = 1; d <= maxDay; d += 1) {
    result.push({
      name: String(d),
      value: expMap.get(d) ?? 0,
      secondaryValue: incMap.get(d) ?? 0,
      color: primaryColor,
    });
  }
  return result;
}
