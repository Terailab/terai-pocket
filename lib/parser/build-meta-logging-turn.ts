import type { ChatTurn } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildMetaLoggingTurn(): ChatTurn {
  return {
    intent: "chitchat",
    reply:
      "Silakan langsung tulis atau ucapkan transaksi dan nominalnya, misalnya *\"makan siang 25rb cash\"* atau *\"gajian 6,5jt\"*.",
    transactions: [],
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.logExpense.label,
      FOLLOW_UP_TEMPLATES.logIncome.label,
    ],
    providerUsed: "rule-based",
  };
}
