import type { ChatTurn } from "@/lib/schema";
import { buildAddChartTurn } from "./build-add-chart-turn";
import { buildRemoveChartTurn } from "./build-remove-chart-turn";
import { detectChartCategoryFilter } from "./detect-chart-category-filter";
import { detectChartType } from "./detect-chart-type";
import { resolveChartSpec } from "./resolve-chart-spec";

export function detectChartRequest(text: string): ChatTurn | null {
  const lower = text.toLowerCase();
  const hasChartWord = /\b(chart|grafik|diagram|visualisasi)\b/.test(lower);
  if (!hasChartWord) return null;

  const wantsRemove = /\b(hapus|hilangkan|buang|tutup|remove|delete)\b/.test(lower);
  if (wantsRemove) {
    return buildRemoveChartTurn(lower);
  }

  const wantsAdd =
    /\b(tambah|tambahkan|buat|buatkan|bikin|tampilkan|munculkan|pasang|kasih|mau|ingin|pengen|lihat)\b/.test(
      lower,
    ) || hasChartWord;

  if (!wantsAdd) return null;

  const initialChartType = detectChartType(lower);
  const categoryFilter = detectChartCategoryFilter(lower);
  const spec = resolveChartSpec(lower, initialChartType, categoryFilter);
  return buildAddChartTurn(spec, categoryFilter);
}
