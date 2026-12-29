import type { CategoryBreakdownItem, SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "./format-rupiah";

export function generateCashflowAdvice(params: {
  budgetBase: number;
  remainingBudget: number;
  dailySafeSpend: number;
  daysLeftInMonth: number;
  spentPercent: number;
  expectedSpendPercent: number;
  topCategory: CategoryBreakdownItem | null;
  recurringHints: string[];
  paceStatus: SummarySnapshot["paceStatus"];
}): string[] {
  const tips: string[] = [];
  const {
    budgetBase,
    remainingBudget,
    dailySafeSpend,
    daysLeftInMonth,
    spentPercent,
    topCategory,
    recurringHints,
    paceStatus,
  } = params;

  if (budgetBase <= 0) {
    tips.push(
      "Catat uang masuk bulan ini atau atur anggaran sendiri supaya jatah aman harian bisa dihitung.",
    );
    return tips;
  }

  if (paceStatus === "defisit") {
    tips.push(
      `Pengeluaran sudah lewat anggaran sebesar ${formatRupiah(Math.abs(remainingBudget))}. Kurangi jajan dulu selama ${daysLeftInMonth} hari ke depan.`,
    );
  } else if (paceStatus === "waspada") {
    tips.push(
      `Pemakaian (${spentPercent.toFixed(0)}%) agak cepat untuk hari ini. Coba jaga belanja di bawah ${formatRupiah(dailySafeSpend)}/hari.`,
    );
  } else {
    tips.push(
      `Keuangan masih aman. Jatah amanmu sekitar ${formatRupiah(dailySafeSpend)}/hari untuk ${daysLeftInMonth} hari tersisa.`,
    );
  }

  if (topCategory && topCategory.total > 0) {
    const potentialCut = Math.round((topCategory.total * 0.15) / 1000) * 1000;
    if (potentialCut >= 10_000) {
      tips.push(
        `Kalau kategori ${topCategory.category} dikurangi 15%, kamu bisa hemat sekitar ${formatRupiah(potentialCut)} bulan ini.`,
      );
    }
  }

  if (recurringHints.length > 0) {
    tips.push(`Pengeluaran berulang: ${recurringHints[0]}`);
  }

  return tips.slice(0, 3);
}
