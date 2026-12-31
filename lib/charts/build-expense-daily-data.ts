import type { Transaction } from "@/lib/schema";
import { getDaysInMonth, getMaxDayToShow } from "@/lib/finance";
import type { CustomChartDatum } from "./chart-types";
import { LOCKED_CHART_COLORS } from "./locked-palette";

export function buildExpenseDailyData(
  scopedExpenses: Transaction[],
  monthKey: string,
  referenceDateIso?: string,
): CustomChartDatum[] {
  const totalDays = getDaysInMonth(monthKey);
  const maxDay = getMaxDayToShow(monthKey, referenceDateIso);

  const dayTotals = new Map<number, { total: number; count: number }>();
  for (const tx of scopedExpenses) {
    const d = Number(tx.occurredAt.slice(8, 10));
    if (d >= 1 && d <= totalDays) {
      const cur = dayTotals.get(d) ?? { total: 0, count: 0 };
      cur.total += tx.amount;
      cur.count += 1;
      dayTotals.set(d, cur);
    }
  }

  const points: CustomChartDatum[] = [];
  for (let d = 1; d <= maxDay; d += 1) {
    const item = dayTotals.get(d);
    const dd = String(d).padStart(2, "0");
    points.push({
      name: String(d),
      value: item?.total ?? 0,
      count: item?.count ?? 0,
      color: LOCKED_CHART_COLORS.periwinkle,
      filter: { kind: "date", value: `${monthKey}-${dd}` },
    });
  }
  return points;
}
