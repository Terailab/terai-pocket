import type { Transaction } from "@/lib/schema";
import { getDaysInMonth } from "@/lib/finance";
import type { CustomChartDatum } from "./chart-types";
import { lockedRankColor } from "./locked-palette";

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
  const toIso = (day: number) =>
    `${monthKey}-${String(day).padStart(2, "0")}`;

  return labels
    .map((label, idx) => {
      const startDay = idx * 7 + 1;
      const endDay = idx === 4 ? totalDays : Math.min(totalDays, (idx + 1) * 7);
      return {
        name: label,
        value: weeks[idx],
        count: counts[idx],
        color: lockedRankColor(idx),
        filter: {
          kind: "dateRange" as const,
          value: `${toIso(startDay)}..${toIso(endDay)}`,
          label,
        },
      };
    })
    .filter((_, idx) => idx < 4 || weeks[4] > 0);
}
