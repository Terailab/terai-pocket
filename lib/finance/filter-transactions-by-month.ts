import type { Transaction } from "@/lib/schema";
import { getMonthKey } from "./get-month-key";

export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthKey: string,
): Transaction[] {
  return transactions
    .filter((tx) => getMonthKey(tx.occurredAt) === monthKey)
    .sort((a, b) => {
      const dateCmp = b.occurredAt.localeCompare(a.occurredAt);
      if (dateCmp !== 0) return dateCmp;
      return b.createdAt.localeCompare(a.createdAt);
    });
}
