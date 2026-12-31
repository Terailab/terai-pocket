import {
  CalendarCheck2,
  Flame,
  PiggyBank,
  Repeat,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatDateId, formatRupiah } from "@/lib/finance";
import type { ReportInsights } from "./report-types";

export interface InsightItem {
  id: string;
  label: string;
  highlight: string;
  sub: string;
  icon: LucideIcon;
  tintClass: string;
  iconClass: string;
}

interface ParsedRecurringHint {
  label: string;
  count: number;
  total: string;
}

function parseRecurringHint(hint: string): ParsedRecurringHint | null {
  const labelMatch = hint.match(/^"(.+?)" muncul (\d+)×/);
  if (!labelMatch) return null;
  const totalMatch = hint.match(/total (Rp[\d.,]+)/);
  if (!totalMatch) return null;
  return {
    label: labelMatch[1],
    count: Number.parseInt(labelMatch[2], 10),
    total: totalMatch[1],
  };
}

export function buildInsightItems(
  summary: SummarySnapshot,
  insights: ReportInsights,
): InsightItem[] {
  const biggestExpense = insights.biggestExpense;
  const parsedHint = summary.recurringHints[0]
    ? parseRecurringHint(summary.recurringHints[0])
    : null;
  const topCategory = summary.topCategory;
  const potentialCut =
    topCategory && topCategory.total > 0
      ? Math.round((topCategory.total * 0.15) / 1000) * 1000
      : 0;

  const savingsAvailable = insights.savingsRatePercent !== null;

  return [
    {
      id: "biggest-expense",
      label: "Pengeluaran terbesar",
      highlight: biggestExpense
        ? formatRupiah(biggestExpense.amount)
        : "—",
      sub: biggestExpense
        ? `${biggestExpense.note} · ${formatDateId(biggestExpense.occurredAt)}`
        : "—",
      icon: Flame,
      tintClass: "bg-[#F9C35C]/20",
      iconClass: "text-[#F9C35C]",
    },
    {
      id: "zero-spend-days",
      label: "Hari tanpa jajan",
      highlight: `${insights.zeroSpendDays} / ${insights.activeDaysCount} hari`,
      sub:
        insights.zeroSpendDays >= 5
          ? "Mantap, konsisten banget!"
          : "Lumayan, terus pertahankan",
      icon: CalendarCheck2,
      tintClass: "bg-[#94A8F8]/20",
      iconClass: "text-[#94A8F8]",
    },
    {
      id: "recurring-hint",
      label: "Sering muncul",
      highlight: parsedHint
        ? `${parsedHint.label} · ${parsedHint.count}×`
        : "Belum ada yang berulang",
      sub: parsedHint
        ? `Total ${parsedHint.total} bulan ini`
        : "Belum ada pola berulang",
      icon: Repeat,
      tintClass: "bg-[#C5B4F5]/20",
      iconClass: "text-[#C5B4F5]",
    },
    {
      id: "savings-rate",
      label: "Tersisa dari pemasukan",
      highlight:
        insights.savingsRatePercent !== null
          ? `${insights.savingsRatePercent}% tersimpan`
          : "Catat uang masuk",
      sub:
        topCategory && potentialCut >= 10_000
          ? `Kurangi ${topCategory.category} 15% untuk hemat lebih banyak.`
          : (summary.adviceTips[1] ??
            summary.adviceTips[0] ??
            "Tetap santai dan terukur"),
      icon: savingsAvailable ? PiggyBank : Sparkles,
      tintClass: savingsAvailable ? "bg-[#C5B4F5]/20" : "bg-[#A1A1AA]/20",
      iconClass: savingsAvailable ? "text-[#C5B4F5]" : "text-[#A1A1AA]",
    },
  ];
}
