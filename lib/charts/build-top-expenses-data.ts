import type { Transaction } from "@/lib/schema";
import { formatDateId } from "@/lib/finance";
import type { CustomChartDatum } from "./chart-types";
import { lockedRankColor } from "./locked-palette";

export function buildTopExpensesData(
  scopedExpenses: Transaction[],
  limit?: number,
): CustomChartDatum[] {
  return scopedExpenses
    .slice()
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit ?? 5)
    .map((tx, i) => {
      const datePart = ` (${formatDateId(tx.occurredAt).split(" ")[0]})`;
      return {
        name: `${tx.note.length > 20 ? `${tx.note.slice(0, 18)}…` : tx.note}${datePart}`,
        value: tx.amount,
        count: 1,
        color: lockedRankColor(i),
        filter: { kind: "search", value: tx.note },
      };
    });
}
