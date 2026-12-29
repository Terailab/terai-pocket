import type { StoredAppState } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function createEmptyAppState(): StoredAppState {
  return {
    version: 1,
    transactions: [],
    messages: [
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        content:
          "Halo! Yuk mulai catat keuangan pertamamu. Cukup ketik dengan bahasa santai, misalnya *\"kopi 25rb tunai\"* atau *\"gajian 6,5jt\"*.",
        timestamp: new Date().toISOString(),
        intent: "chitchat",
        providerUsed: "rule-based",
        suggestedFollowUps: [
          FOLLOW_UP_TEMPLATES.logExpense.label,
          FOLLOW_UP_TEMPLATES.logIncome.label,
          FOLLOW_UP_TEMPLATES.monthlySummary.label,
        ],
      },
    ],
    manualBudgets: {},
    customCharts: [],
  };
}
