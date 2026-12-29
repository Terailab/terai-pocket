import type { PaymentMethod } from "@/lib/schema";

export function detectPaymentMethod(text: string): PaymentMethod {
  const lower = text.toLowerCase();
  if (/\bqris\b/.test(lower)) return "QRIS";
  if (/\b(cash|tunai|kontan)\b/.test(lower)) return "Tunai";
  if (/\b(gopay|ovo|dana|shopeepay|spay|linkaja|e-wallet|ewallet)\b/.test(lower)) {
    return "E-Wallet";
  }
  if (/\b(kartu kredit|credit card|\bcc\b)\b/.test(lower)) return "Kartu Kredit";
  if (/\bdebit\b/.test(lower)) return "Debit";
  if (
    /\b(transfer|trf|tf|bca|mandiri|bri|bni|bsi|seabank|jago|jenius)\b/.test(lower)
  ) {
    return "Transfer";
  }
  return "Tidak diketahui";
}
