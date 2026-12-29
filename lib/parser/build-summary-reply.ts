import type { ChatTurn, SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildSummaryReply(
  summary: SummarySnapshot,
  isAdvice: boolean,
): ChatTurn {
  const lines: string[] = [];

  if (summary.confirmedCount === 0) {
    return {
      intent: isAdvice ? "advice" : "query_summary",
      reply: `Belum ada catatan di **${summary.monthLabel}**. Coba ketik misalnya *"gajian 6,5jt"* atau *"kopi 24rb qris"*.`,
      transactions: [],
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.logIncome.label,
        FOLLOW_UP_TEMPLATES.logExpense.label,
      ],
      providerUsed: "rule-based",
    };
  }

  lines.push(`Ringkasan **${summary.monthLabel}**:`);
  lines.push(`- Uang masuk: **${formatRupiah(summary.income)}**`);
  lines.push(`- Uang keluar: **${formatRupiah(summary.expense)}**`);
  lines.push(
    `- Sisa anggaran: **${formatRupiah(summary.remainingBudget)}** (${summary.budgetSource === "manual" ? "dari anggaran pilihanmu" : "dari uang masuk bulan ini"})`,
  );
  lines.push(
    `- Jatah aman per hari: **${formatRupiah(summary.dailySafeSpend)}** (${summary.daysLeftInMonth} hari tersisa)`,
  );

  if (summary.topCategory) {
    lines.push(
      `\nPengeluaran terbesar ada di **${summary.topCategory.category}** sebesar **${formatRupiah(summary.topCategory.total)}** (${summary.topCategory.sharePercent.toFixed(0)}%).`,
    );
  }

  if (summary.draftCount > 0) {
    lines.push(
      `Ada **${summary.draftCount} catatan yang perlu dicek** di tab Laporan sebelum ikut dihitung.`,
    );
  }

  if (isAdvice || summary.adviceTips.length > 0) {
    lines.push("\n**Saran hemat:**");
    for (const tip of summary.adviceTips) {
      lines.push(`- ${tip}`);
    }
  }

  return {
    intent: isAdvice ? "advice" : "query_summary",
    reply: lines.join("\n"),
    transactions: [],
    suggestedFollowUps: isAdvice
      ? [
          FOLLOW_UP_TEMPLATES.topSpending.label,
          FOLLOW_UP_TEMPLATES.logExpense.label,
        ]
      : [
          FOLLOW_UP_TEMPLATES.savingAdvice.label,
          FOLLOW_UP_TEMPLATES.logExpense.label,
        ],
    providerUsed: "rule-based",
  };
}
