import type { TransactionCategory } from "@/lib/schema";
import { CATEGORY_RULES } from "./keywords/category-rules";

export function detectChartCategoryFilter(
  lower: string,
): TransactionCategory | undefined {
  for (const rule of CATEGORY_RULES) {
    if (rule.category === "Gaji & Bonus") continue;
    const catLower = rule.category.toLowerCase();
    if (
      lower.includes(catLower) ||
      (rule.category === "Makanan & Minuman" &&
        /\b(makan|makanan|minum|minuman|kopi|f&b|kuliner|jajan)\b/.test(lower)) ||
      (rule.category === "Tagihan & Kos" &&
        /\b(kos|kost|tagihan|listrik|wifi)\b/.test(lower)) ||
      (rule.category === "Transportasi" &&
        /\b(transport|transportasi|ojol|bensin)\b/.test(lower)) ||
      (rule.category === "Hiburan" &&
        /\b(hiburan|nonton|netflix|game)\b/.test(lower)) ||
      (rule.category === "Belanja" && /\b(belanja|shopping)\b/.test(lower)) ||
      (rule.category === "Kesehatan" &&
        /\b(kesehatan|obat|apotek)\b/.test(lower)) ||
      (rule.category === "Pendidikan" &&
        /\b(pendidikan|buku|kursus|kuliah)\b/.test(lower))
    ) {
      return rule.category;
    }
  }
  return undefined;
}
