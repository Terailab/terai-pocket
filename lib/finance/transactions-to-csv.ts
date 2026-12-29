import type { Transaction } from "@/lib/schema";
import { escapeCsvCell } from "./escape-csv-cell";

export function transactionsToCsv(transactions: Transaction[]): string {
  const headers = [
    "Tanggal",
    "Jenis",
    "Kategori",
    "Catatan",
    "Metode Pembayaran",
    "Nominal (IDR)",
    "Status",
    "Confidence",
  ];

  const rows = transactions.map((tx) => [
    tx.occurredAt,
    tx.type === "income" ? "Pemasukan" : "Pengeluaran",
    tx.category,
    tx.note,
    tx.paymentMethod,
    tx.amount,
    tx.status,
    tx.confidence.toFixed(2),
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");
}
