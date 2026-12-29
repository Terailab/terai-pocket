import type { Transaction } from "@/lib/schema";
import { getDaysInMonth } from "@/lib/finance";
import type { CustomChartDatum } from "./chart-types";
import { DEFAULT_COLOR_PALETTE } from "./default-color-palette";

export function buildExpenseWeeklyData(
  scopedExpenses: Transaction[],
  monthKey: string,
): CustomChartDatum[] {
  const weeks = [0, 0, 0, 0, 0];
  const counts = [0, 0, 0, 0, 0];
  for (const tx of scopedExpenses) {
    const d = Number(tx.occurredAt.slice(8, 10)) || 1;
    const idx = Math.min(4, Math.floor((d - 1) / 7));
    weeks[idx] += tx.amount;
    counts[idx] += 1;
  }

  const totalDays = getDaysInMonth(monthKey);
  const labels = [
    "Minggu 1",
    "Minggu 2",
    "Minggu 3",
    "Minggu 4",
    `Tgl 29–${totalDays}`,
  ];
  return labels
    .map((label, idx) => ({
      name: label,
      value: weeks[idx],
      count: counts[idx],
      color: DEFAULT_COLOR_PALETTE[idx % DEFAULT_COLOR_PALETTE.length],
    }))
    .filter((_, idx) => idx < 4 || weeks[4] > 0);
}
