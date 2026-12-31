import type { Transaction, TransactionCategory } from "@/lib/schema";
import { getDaysInMonth, getMaxDayToShow } from "@/lib/finance";
import type { CustomChartDatum } from "./chart-types";
import { LOCKED_CHART_COLORS } from "./locked-palette";

export function buildIncomeVsExpenseDailyData(
  monthTxs: Transaction[],
  monthKey: string,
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
    if (categoryFilter && tx.category !== categoryFilter) continue;
    if (tx.type === "income") {
      incMap.set(d, (incMap.get(d) ?? 0) + tx.amount);
    } else {
      expMap.set(d, (expMap.get(d) ?? 0) + tx.amount);
    }
  }

  const result: CustomChartDatum[] = [];
  for (let d = 1; d <= maxDay; d += 1) {
    const dd = String(d).padStart(2, "0");
    result.push({
      name: String(d),
      value: expMap.get(d) ?? 0,
      secondaryValue: incMap.get(d) ?? 0,
      color: LOCKED_CHART_COLORS.periwinkle,
      filter: { kind: "date", value: `${monthKey}-${dd}` },
    });
  }
  return result;
}
