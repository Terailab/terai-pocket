import type { Transaction } from "@/lib/schema";
import type { CustomChartDatum } from "./chart-types";
import { lockedRankColor } from "./locked-palette";

export function buildExpenseByCategoryData(
  scopedExpenses: Transaction[],
  limit?: number,
): CustomChartDatum[] {
  const map = new Map<string, { total: number; count: number }>();
  for (const tx of scopedExpenses) {
    const cur = map.get(tx.category) ?? { total: 0, count: 0 };
    cur.total += tx.amount;
    cur.count += 1;
    map.set(tx.category, cur);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, limit ?? 8)
    .map(([category, data], i) => ({
      name: category,
      value: data.total,
      count: data.count,
      color: lockedRankColor(i),
      filter: { kind: "category", value: category },
    }));
}
