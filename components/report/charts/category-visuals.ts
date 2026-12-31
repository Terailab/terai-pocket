import type { TransactionCategory } from "@/lib/schema";

export interface CategoryVisual {
  segment: string;
  iconBg: string;
  iconInk: string;
  iconAccent: string;
}

export const CATEGORY_VISUALS: Record<TransactionCategory, CategoryVisual> = {
  "Tagihan & Kos": {
    segment: "#7B6CE6",
    iconBg: "#EDE9FE",
    iconInk: "#4F46C8",
    iconAccent: "#C5B4F5",
  },
  Belanja: {
    segment: "#EC4899",
    iconBg: "#FCE7F3",
    iconInk: "#BE185D",
    iconAccent: "#F9A8D4",
  },
  Kesehatan: {
    segment: "#14B8A6",
    iconBg: "#CCFBF1",
    iconInk: "#0F766E",
    iconAccent: "#5EEAD4",
  },
  Transportasi: {
    segment: "#6F8BEF",
    iconBg: "#DBEAFE",
    iconInk: "#3B5BDB",
    iconAccent: "#94A8F8",
  },
  "Makanan & Minuman": {
    segment: "#E6AE45",
    iconBg: "#FFEDD5",
    iconInk: "#8A4B08",
    iconAccent: "#F9C35C",
  },
  Hiburan: {
    segment: "#9B5DE5",
    iconBg: "#F3E8FF",
    iconInk: "#7E22CE",
    iconAccent: "#D8B4FE",
  },
  Pendidikan: {
    segment: "#EAB308",
    iconBg: "#FEF3C7",
    iconInk: "#854D0E",
    iconAccent: "#FDE68A",
  },
  "Gaji & Bonus": {
    segment: "#10B981",
    iconBg: "#D1FAE5",
    iconInk: "#047857",
    iconAccent: "#6EE7B7",
  },
  Lainnya: {
    segment: "#64748B",
    iconBg: "#E4E4E7",
    iconInk: "#52525B",
    iconAccent: "#A1A1AA",
  },
};

export function getCategoryVisual(category: TransactionCategory): CategoryVisual {
  return CATEGORY_VISUALS[category] ?? CATEGORY_VISUALS.Lainnya;
}
