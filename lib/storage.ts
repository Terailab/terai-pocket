import { StoredAppStateSchema, type StoredAppState } from "./schema";
import { buildDemoState } from "./demo-data";
import { FOLLOW_UP_TEMPLATES } from "./follow-up-prompts";

const STORAGE_KEY = "terai-pocket:v0.1:state-v2";

export function loadAppState(): StoredAppState {
  if (typeof window === "undefined") {
    return buildDemoState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = buildDemoState();
      saveAppState(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    const validated = StoredAppStateSchema.safeParse(parsed);
    if (!validated.success) {
      const demo = buildDemoState();
      saveAppState(demo);
      return demo;
    }
    return validated.data;
  } catch {
    return buildDemoState();
  }
}

export function saveAppState(state: StoredAppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in prototype mode.
  }
}

export function resetToDemoState(): StoredAppState {
  const demo = buildDemoState();
  saveAppState(demo);
  return demo;
}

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
