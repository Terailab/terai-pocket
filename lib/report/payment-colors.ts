import type { PaymentMethod } from "@/lib/schema";

export const PAYMENT_COLORS: Record<PaymentMethod, string> = {
  QRIS: "#6D28D9",
  Transfer: "#6366f1",
  "E-Wallet": "#0ea5e9",
  Tunai: "#f59e0b",
  Debit: "#8b5cf6",
  "Kartu Kredit": "#ec4899",
  "Tidak diketahui": "#94a3b8",
};
