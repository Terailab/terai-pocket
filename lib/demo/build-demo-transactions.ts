import type { Transaction } from "@/lib/schema";
import { buildDailyDemoTransactions } from "./build-daily-demo-transactions";
import { buildExtraDemoTransactions } from "./build-extra-demo-transactions";
import { buildFixedDemoTransactions } from "./build-fixed-demo-transactions";

export function buildDemoTransactions(
  referenceDate: Date,
  monthKey: string,
  nowIso: string,
): Transaction[] {
  return [
    ...buildFixedDemoTransactions(monthKey, referenceDate, nowIso),
    ...buildDailyDemoTransactions(referenceDate, nowIso),
    ...buildExtraDemoTransactions(referenceDate, nowIso),
  ];
}
