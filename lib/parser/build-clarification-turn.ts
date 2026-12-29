import type { ChatTurn, TransactionDraft } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildClarificationTurn(drafts: TransactionDraft[]): ChatTurn {
  const firstDraft = drafts.find((d) => d.needsConfirmation)!;
  const clarificationQuestion =
    firstDraft.amount <= 0
      ? `Nominal untuk "${firstDraft.note}" berapa rupiah?`
      : `Transaksi "${firstDraft.note}" (${formatRupiah(firstDraft.amount)}) ini termasuk **pemasukan** atau **pengeluaran**?`;

  return {
    intent: "clarify_transaction",
    reply: `Saya simpan dulu sebagai **perlu dicek** supaya totalnya tetap akurat. ${clarificationQuestion}`,
    transactions: drafts,
    clarificationQuestion,
    suggestedFollowUps:
      firstDraft.amount <= 0
        ? [FOLLOW_UP_TEMPLATES.fillAmount.label]
        : [
            FOLLOW_UP_TEMPLATES.markExpense.label,
            FOLLOW_UP_TEMPLATES.markIncome.label,
          ],
    providerUsed: "rule-based",
  };
}
