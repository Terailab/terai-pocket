import type { Transaction } from "@/lib/schema";
import { formatMonthLabel } from "./format-month-label";
import { getMonthKey } from "./get-month-key";

export function getMonthOptions(
  transactions: Transaction[],
  currentMonthKey: string,
): Array<{ key: string; label: string }> {
  const keys = new Set<string>([currentMonthKey]);
  for (const tx of transactions) {
    const mk = getMonthKey(tx.occurredAt);
    if (/^\d{4}-\d{2}$/.test(mk)) {
      keys.add(mk);
    }
  }
  return Array.from(keys)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => ({ key, label: formatMonthLabel(key) }));
}
