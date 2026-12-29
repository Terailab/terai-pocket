import type { ChatTurn } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildFallbackTurn(): ChatTurn {
  return {
    intent: "chitchat",
    reply:
      "Aku belum menangkap nominal atau transaksi dari pesan itu. Coba tulis contoh seperti *\"makan siang 25rb cash\"*, *\"bayar kos 800k\"*, atau tanya *\"rekap bulan ini\"*.",
    transactions: [],
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.logExpense.label,
      FOLLOW_UP_TEMPLATES.monthlySummary.label,
    ],
    providerUsed: "rule-based",
  };
}
