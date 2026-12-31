import type { PaymentMethod } from "@/lib/schema";

export interface PaymentVisual {
  iconBg: string;
  iconInk: string;
  iconAccent: string;
}

export const PAYMENT_VISUALS: Record<PaymentMethod, PaymentVisual> = {
  Transfer: {
    iconBg: "#FEF3C7",
    iconInk: "#854D0E",
    iconAccent: "#F9C35C",
  },
  QRIS: {
    iconBg: "#EDE9FE",
    iconInk: "#4F46C8",
    iconAccent: "#C5B4F5",
  },
  "E-Wallet": {
    iconBg: "#E0E7FF",
    iconInk: "#3B5BDB",
    iconAccent: "#94A8F8",
  },
  Debit: {
    iconBg: "#E8E7F3",
    iconInk: "#4A4866",
    iconAccent: "#B9B7D6",
  },
  Tunai: {
    iconBg: "#E0F2E7",
    iconInk: "#2F6B52",
    iconAccent: "#A7DCC5",
  },
  "Kartu Kredit": {
    iconBg: "#F3EDE3",
    iconInk: "#6B5744",
    iconAccent: "#D9C7AE",
  },
  "Tidak diketahui": {
    iconBg: "transparent",
    iconInk: "currentColor",
    iconAccent: "currentColor",
  },
};

export function getPaymentVisual(method: PaymentMethod): PaymentVisual {
  return PAYMENT_VISUALS[method] ?? PAYMENT_VISUALS["Tidak diketahui"];
}
