import { isIncompleteExpense } from "@/lib/report";
import type { Transaction } from "@/lib/schema";
import type { StatusFilter } from "../types";

export function filterTransactions(
  transactions: Transaction[],
  searchQuery: string,
  categoryFilter: string,
  statusFilter: StatusFilter,
  dateFilter = "all",
  paymentMethodFilter = "all",
): Transaction[] {
  const q = searchQuery.trim().toLowerCase();
  return transactions.filter((tx) => {
    if (categoryFilter !== "all" && tx.category !== categoryFilter) {
      return false;
    }
    if (dateFilter !== "all") {
      if (dateFilter.includes("..")) {
        const [startIso, endIso] = dateFilter.split("..");
        if (tx.occurredAt < startIso || tx.occurredAt > endIso) {
          return false;
        }
      } else if (tx.occurredAt !== dateFilter) {
        return false;
      }
    }
    if (paymentMethodFilter !== "all") {
      if (tx.type !== "expense") return false;
      if (paymentMethodFilter === "Tidak diketahui") {
        if (!isIncompleteExpense(tx)) return false;
      } else if (tx.paymentMethod !== paymentMethodFilter) {
        return false;
      }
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
