import type { Transaction } from "@/lib/schema";
import { formatDateId } from "@/lib/finance";
import { CATEGORY_COLORS } from "@/lib/report";
import type { CustomChartDatum } from "./chart-types";
import { DEFAULT_COLOR_PALETTE } from "./default-color-palette";

export function buildTopExpensesData(
  scopedExpenses: Transaction[],
  limit?: number,
): CustomChartDatum[] {
  return scopedExpenses
    .slice()
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit ?? 5)
    .map((tx, i) => ({
      name:
        tx.note.length > 20
          ? `${tx.note.slice(0, 18)}…`
          : `${tx.note} (${formatDateId(tx.occurredAt).split(" ")[0]})`,
      value: tx.amount,
      count: 1,
      color:
        CATEGORY_COLORS[tx.category] ??
        DEFAULT_COLOR_PALETTE[i % DEFAULT_COLOR_PALETTE.length],
    }));
}
