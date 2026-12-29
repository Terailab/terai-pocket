import type { Transaction } from "@/lib/schema";
import type { StatusFilter } from "../types";

export function filterTransactions(
  transactions: Transaction[],
  searchQuery: string,
  categoryFilter: string,
  statusFilter: StatusFilter,
): Transaction[] {
  const q = searchQuery.trim().toLowerCase();
  return transactions.filter((tx) => {
    if (categoryFilter !== "all" && tx.category !== categoryFilter) {
      return false;
    }
    if (statusFilter !== "all" && tx.status !== statusFilter) {
      return false;
    }
    if (q) {
      const hay = `${tx.note} ${tx.category} ${tx.paymentMethod}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
