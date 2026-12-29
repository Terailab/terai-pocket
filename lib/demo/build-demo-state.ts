import type { StoredAppState } from "@/lib/schema";
import { toIsoDate } from "@/lib/finance";
import { buildDemoMessages } from "./build-demo-messages";
import { buildDemoTransactions } from "./build-demo-transactions";

export function buildDemoState(referenceDate = new Date()): StoredAppState {
  const monthKey = toIsoDate(referenceDate).slice(0, 7);
  const nowIso = referenceDate.toISOString();

  return {
    version: 1,
    transactions: buildDemoTransactions(referenceDate, monthKey, nowIso),
    messages: buildDemoMessages(nowIso),
    manualBudgets: {
      [monthKey]: 4_500_000,
    },
    customCharts: [],
  };
}
