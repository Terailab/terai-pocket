import type { Transaction } from "@/lib/schema";
import { daysAgoIso } from "./days-ago-iso";

export function buildFixedDemoTransactions(
  monthKey: string,
  referenceDate: Date,
  nowIso: string,
): Transaction[] {
  return [
    {
      id: "demo-1",
      type: "income",
      amount: 6_500_000,
      category: "Gaji & Bonus",
      paymentMethod: "Transfer",
      note: "Gaji bulanan",
      occurredAt: `${monthKey}-01`,
      confidence: 0.99,
      needsConfirmation: false,
      status: "confirmed",
      sourceMessage: "gajian 6,5jt transfer",
      createdAt: nowIso,
    },
    {
      id: "demo-2",
      type: "expense",
      amount: 1_200_000,
      category: "Tagihan & Kos",
      paymentMethod: "Transfer",
      note: "Bayar kos bulanan",
      occurredAt: `${monthKey}-02`,
      confidence: 0.98,
      needsConfirmation: false,
      status: "confirmed",
      sourceMessage: "bayar kos 1,2jt transfer",
      createdAt: nowIso,
    },
    {
      id: "demo-3",
      type: "expense",
      amount: 350_000,
      category: "Tagihan & Kos",
      paymentMethod: "QRIS",
      note: "WiFi dan token listrik",
      occurredAt: daysAgoIso(referenceDate, 10),
      confidence: 0.95,
      needsConfirmation: false,
      status: "confirmed",
      sourceMessage: "wifi dan token listrik 350rb qris",
      createdAt: nowIso,
    },
  ];
}
