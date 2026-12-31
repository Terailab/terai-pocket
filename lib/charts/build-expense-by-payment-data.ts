import type { Transaction } from "@/lib/schema";
import type { CustomChartDatum } from "./chart-types";
import { lockedRankColor } from "./locked-palette";

export function buildExpenseByPaymentData(
  scopedExpenses: Transaction[],
  limit?: number,
): CustomChartDatum[] {
  const map = new Map<
    string,
    { label: string; total: number; count: number }
  >();
  for (const tx of scopedExpenses) {
    const isUnknown = tx.paymentMethod === "Tidak diketahui";
    const key = tx.paymentMethod;
    const cur = map.get(key) ?? {
      label: isUnknown ? "Belum diisi" : tx.paymentMethod,
      total: 0,
      count: 0,
    };
    cur.total += tx.amount;
    cur.count += 1;
    map.set(key, cur);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, limit ?? 8)
    .map(([method, data], i) => ({
      name: data.label,
      value: data.total,
      count: data.count,
      color: lockedRankColor(i),
      filter: { kind: "payment", value: method },
    }));
}
