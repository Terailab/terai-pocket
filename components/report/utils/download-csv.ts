import type { Transaction } from "@/lib/schema";
import { transactionsToCsv } from "@/lib/finance";

export function downloadTransactionsCsv(
  transactions: Transaction[],
  selectedMonth: string,
): void {
  const csv = transactionsToCsv(transactions);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `terai-pocket-${selectedMonth}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
