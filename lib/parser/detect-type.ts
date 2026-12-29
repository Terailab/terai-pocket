import type { TransactionType } from "@/lib/schema";
import { AMBIGUOUS_TRANSFER_KEYWORDS } from "./keywords/ambiguous-transfer-keywords";
import { EXPENSE_KEYWORDS } from "./keywords/expense-keywords";
import { INCOME_KEYWORDS } from "./keywords/income-keywords";

export function detectType(text: string): {
  type: TransactionType;
  ambiguous: boolean;
} {
  const lower = ` ${text.toLowerCase()} `;
  const hasIncome = INCOME_KEYWORDS.some((kw) => lower.includes(kw));
  const hasExpense = EXPENSE_KEYWORDS.some((kw) => lower.includes(kw));

  if (hasIncome && !hasExpense) return { type: "income", ambiguous: false };
  if (hasExpense && !hasIncome) return { type: "expense", ambiguous: false };

  const isAmbiguousTransfer =
    AMBIGUOUS_TRANSFER_KEYWORDS.some((kw) => lower.includes(kw)) &&
    !lower.includes(" ke ") &&
    !lower.includes(" dari ");

  if (isAmbiguousTransfer) return { type: "expense", ambiguous: true };
  if (hasIncome && hasExpense) return { type: "expense", ambiguous: true };

  return { type: "expense", ambiguous: false };
}
