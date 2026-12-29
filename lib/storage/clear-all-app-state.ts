import type { StoredAppState } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";
import { saveAppState } from "./save-app-state";

export function clearAllAppState(): StoredAppState {
  const empty: StoredAppState = {
    version: 1,
    transactions: [],
    messages: [
      {
        id: `empty-${Date.now()}`,
        role: "assistant",
        content:
          "Semua catatan sudah dihapus. Silakan mulai catat lagi, misalnya *\"makan siang 25rb tunai\"* atau *\"gajian 6,5jt\"*.",
        timestamp: new Date().toISOString(),
        intent: "chitchat",
        providerUsed: "rule-based",
        suggestedFollowUps: [
          FOLLOW_UP_TEMPLATES.logIncome.label,
          FOLLOW_UP_TEMPLATES.logExpense.label,
          FOLLOW_UP_TEMPLATES.monthlySummary.label,
        ],
      },
    ],
    manualBudgets: {},
    customCharts: [],
  };
  saveAppState(empty);
  return empty;
}
