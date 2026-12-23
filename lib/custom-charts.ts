import type { CustomChartConfig, Transaction } from "./schema";
import {
  filterTransactionsByMonth,
  formatDateId,
  getDaysInMonth,
  getMonthKey,
  toIsoDate,
} from "./finance-engine";
import { CATEGORY_COLORS, PAYMENT_COLORS } from "./report-insights";

export interface CustomChartDatum {
  name: string;
  value: number;
  secondaryValue?: number;
  count?: number;
  color: string;
}

const DEFAULT_COLOR_PALETTE = [
  "#10b981",
  "#6366f1",
  "#f97316",
  "#0ea5e9",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
  "#f59e0b",
];

export function computeCustomChartData(
  config: CustomChartConfig,
  transactions: Transaction[],
  monthKey: string,
  referenceDateIso?: string,
): CustomChartDatum[] {
  const monthTxs = filterTransactionsByMonth(transactions, monthKey).filter(
    (tx) => tx.status === "confirmed" && tx.amount > 0,
  );

  const scopedExpenses = monthTxs.filter((tx) => {
    if (tx.type !== "expense") return false;
    if (config.categoryFilter && tx.category !== config.categoryFilter) {
      return false;
    }
    return true;
  });

  const primaryColor = config.color ?? "#10b981";

  switch (config.metric) {
    case "expense_by_category": {
      const map = new Map<string, { total: number; count: number }>();
      for (const tx of scopedExpenses) {
        const cur = map.get(tx.category) ?? { total: 0, count: 0 };
        cur.total += tx.amount;
        cur.count += 1;
        map.set(tx.category, cur);
      }
      return Array.from(map.entries())
        .sort((a, b) => b[1].total - a[1].total)
        .slice(0, config.limit ?? 8)
        .map(([cat, data], i) => ({
          name: cat,
          value: data.total,
          count: data.count,
          color:
            CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS] ??
            DEFAULT_COLOR_PALETTE[i % DEFAULT_COLOR_PALETTE.length],
        }));
    }

    case "expense_by_payment": {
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
        .slice(0, config.limit ?? 8)
        .map(([method, data], i) => ({
          name: method,
          value: data.total,
          count: data.count,
          color:
            PAYMENT_COLORS[method as keyof typeof PAYMENT_COLORS] ??
            DEFAULT_COLOR_PALETTE[i % DEFAULT_COLOR_PALETTE.length],
        }));
    }

    case "expense_daily": {
      const totalDays = getDaysInMonth(monthKey);
      const refIso = referenceDateIso ?? toIsoDate(new Date());
      const maxDay =
        monthKey === getMonthKey(refIso)
          ? Math.max(1, Math.min(Number(refIso.slice(8, 10)) || totalDays, totalDays))
          : totalDays;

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
        points.push({
          name: String(d),
          value: item?.total ?? 0,
          count: item?.count ?? 0,
          color: primaryColor,
        });
      }
      return points;
    }

    case "expense_weekly": {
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

    case "income_vs_expense_daily": {
      const totalDays = getDaysInMonth(monthKey);
      const refIso = referenceDateIso ?? toIsoDate(new Date());
      const maxDay =
        monthKey === getMonthKey(refIso)
          ? Math.max(1, Math.min(Number(refIso.slice(8, 10)) || totalDays, totalDays))
          : totalDays;

      const incMap = new Map<number, number>();
      const expMap = new Map<number, number>();

      for (const tx of monthTxs) {
        const d = Number(tx.occurredAt.slice(8, 10));
        if (d < 1 || d > totalDays) continue;
        if (tx.type === "income") {
          incMap.set(d, (incMap.get(d) ?? 0) + tx.amount);
        } else if (!config.categoryFilter || tx.category === config.categoryFilter) {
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

    case "top_expenses": {
      return scopedExpenses
        .slice()
        .sort((a, b) => b.amount - a.amount)
        .slice(0, config.limit ?? 5)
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
  }
}

export function chartTypeLabel(type: CustomChartConfig["chartType"]): string {
  switch (type) {
    case "bar":
      return "Batang";
    case "line":
      return "Garis";
    case "area":
      return "Area";
    case "donut":
      return "Donat";
  }
}
