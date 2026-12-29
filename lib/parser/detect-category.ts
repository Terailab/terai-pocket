import type { TransactionCategory, TransactionType } from "@/lib/schema";
import { CATEGORY_RULES } from "./keywords/category-rules";

export function detectCategory(
  text: string,
  type: TransactionType,
): TransactionCategory {
  const lower = text.toLowerCase();
  if (type === "income") {
    const salaryMatch = CATEGORY_RULES[0].keywords.some((kw) =>
      lower.includes(kw),
    );
    return salaryMatch ? "Gaji & Bonus" : "Lainnya";
  }

  for (const rule of CATEGORY_RULES) {
    if (rule.category === "Gaji & Bonus") continue;
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.category;
    }
  }
  return "Lainnya";
}
