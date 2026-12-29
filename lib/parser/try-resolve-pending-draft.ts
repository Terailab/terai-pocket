import type {
  ChatTurn,
  PendingDraftRef,
  TransactionDraft,
  TransactionType,
} from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";
import { detectPaymentMethod } from "./detect-payment-method";
import { extractAmount } from "./extract-amount";

export function tryResolvePendingDraft(
  message: string,
  pendingDraft: PendingDraftRef,
): ChatTurn | null {
  const lower = message.trim().toLowerCase();
  const amountInfo = extractAmount(message);

  const explicitIncome = /^(masuk|pemasukan|income|terima|dikasih)\b/.test(lower);
  const explicitExpense = /^(keluar|pengeluaran|expense|bayar|kirim)\b/.test(lower);

  if (pendingDraft.amount <= 0 && amountInfo) {
    const resolvedType = explicitIncome
      ? "income"
      : explicitExpense
        ? "expense"
        : pendingDraft.type;
    const method = detectPaymentMethod(message);
    const draft: TransactionDraft = {
      type: resolvedType,
      amount: amountInfo.amount,
      category: pendingDraft.category,
      paymentMethod:
        method !== "Tidak diketahui" ? method : pendingDraft.paymentMethod,
      note: pendingDraft.note,
      occurredAt: pendingDraft.occurredAt,
      confidence: 0.92,
      needsConfirmation: false,
    };

    return {
      intent: "log_transaction",
      reply: `Sudah dilengkapi! **${draft.note}** dicatat **${formatRupiah(draft.amount)}** (${draft.type === "income" ? "Uang masuk" : "Uang keluar"} · ${draft.category}).`,
      transactions: [draft],
      resolvesPendingDraft: true,
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.topSpending.label,
        FOLLOW_UP_TEMPLATES.logExpense.label,
      ],
      providerUsed: "rule-based",
    };
  }

  if (pendingDraft.amount > 0 && (explicitIncome || explicitExpense)) {
    const resolvedType: TransactionType = explicitIncome ? "income" : "expense";
    const draft: TransactionDraft = {
      type: resolvedType,
      amount: pendingDraft.amount,
      category:
        resolvedType === "income" && pendingDraft.category === "Lainnya"
          ? "Lainnya"
          : pendingDraft.category,
      paymentMethod: pendingDraft.paymentMethod,
      note: pendingDraft.note,
      occurredAt: pendingDraft.occurredAt,
      confidence: 0.92,
      needsConfirmation: false,
    };

    return {
      intent: "log_transaction",
      reply: `Oke, transaksi **"${draft.note}"** dikonfirmasi sebagai **${resolvedType === "income" ? "Pemasukan" : "Pengeluaran"}** sebesar **${formatRupiah(draft.amount)}**.`,
      transactions: [draft],
      resolvesPendingDraft: true,
      providerUsed: "rule-based",
    };
  }

  return null;
}
