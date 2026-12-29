import type { Transaction } from "@/lib/schema";
import { PAYMENT_COLORS } from "@/lib/report";
import type { CustomChartDatum } from "./chart-types";
import { DEFAULT_COLOR_PALETTE } from "./default-color-palette";

export function buildExpenseByPaymentData(
  scopedExpenses: Transaction[],
  limit?: number,
): CustomChartDatum[] {
  const map = new Map<string, { total: number; count: number }>();
  for (const tx of scopedExpenses) {
    const label =
      tx.paymentMethod === "Tidak diketahui" ? "Belum diisi" : tx.paymentMethod;
    const cur = map.get(label) ?? { total: 0, count: 0 };
    cur.total += tx.amount;
    cur.count += 1;
    map.set(label, cur);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, limit ?? 8)
    .map(([method, data], i) => ({
      name: method,
      value: data.total,
      count: data.count,
      color:
        PAYMENT_COLORS[method as keyof typeof PAYMENT_COLORS] ??
        DEFAULT_COLOR_PALETTE[i % DEFAULT_COLOR_PALETTE.length],
    }));
}
