import type { PaymentMethod } from "@/lib/schema";
import { EXPENSE_KEYWORDS } from "./keywords/expense-keywords";
import { INCOME_KEYWORDS } from "./keywords/income-keywords";

export function looksLikeTransaction(
  chunk: string,
  paymentMethod: PaymentMethod,
): boolean {
  const lower = chunk.toLowerCase();
  return (
    INCOME_KEYWORDS.some((kw) => lower.includes(kw)) ||
    EXPENSE_KEYWORDS.some((kw) => lower.includes(kw)) ||
    paymentMethod !== "Tidak diketahui"
  );
}
