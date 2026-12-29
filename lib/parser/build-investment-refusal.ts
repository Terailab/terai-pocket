import type { ChatTurn, SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildInvestmentRefusal(summary: SummarySnapshot): ChatTurn {
  const safeTip =
    summary.dailySafeSpend > 0
      ? `Saat ini jatah aman harianmu sekitar **${formatRupiah(summary.dailySafeSpend)}/hari** untuk sisa ${summary.daysLeftInMonth} hari bulan ini.`
      : "Kamu bisa mulai dari merapikan catatan pemasukan dan pengeluaran bulan ini.";

  return {
    intent: "refuse_investment",
    reply: `Maaf, saya tidak bisa memberi saran investasi seperti saham, kripto, atau obligasi.\n\nSaya hanya membantu mencatat dan merapikan uang harianmu. ${safeTip}`,
    transactions: [],
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.topSpending.label,
      FOLLOW_UP_TEMPLATES.savingAdvice.label,
    ],
    providerUsed: "rule-based",
  };
}
