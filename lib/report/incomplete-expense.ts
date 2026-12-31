import type { Transaction } from "@/lib/schema";

export function isIncompleteExpense(tx: Transaction): boolean {
  return (
    tx.type === "expense" &&
    (tx.paymentMethod === "Tidak diketahui" || tx.amount <= 0)
  );
}
