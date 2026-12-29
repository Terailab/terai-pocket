import type { ChatTurn, TransactionDraft } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildLogTransactionsTurn(drafts: TransactionDraft[]): ChatTurn {
  const summaryLines = drafts.map((d) => {
    const sign = d.type === "income" ? "+" : "-";
    const methodLabel =
      d.paymentMethod !== "Tidak diketahui" ? ` · ${d.paymentMethod}` : "";
    return `- **${d.note}**: ${sign}${formatRupiah(d.amount)} (${d.category}${methodLabel})`;
  });

  const plural = drafts.length > 1 ? `${drafts.length} catatan` : "Berhasil dicatat";
  return {
    intent: "log_transaction",
    reply: `${plural}:\n${summaryLines.join("\n")}`,
    transactions: drafts,
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.logExpense.label,
      FOLLOW_UP_TEMPLATES.topSpending.label,
      FOLLOW_UP_TEMPLATES.savingAdvice.label,
    ],
    providerUsed: "rule-based",
  };
}
