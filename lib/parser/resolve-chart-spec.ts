import type {
  CustomChartMetric,
  CustomChartType,
  TransactionCategory,
} from "@/lib/schema";

export interface ChartSpec {
  chartType: CustomChartType;
  metric: CustomChartMetric;
  title: string;
  subtitle: string;
  limit?: number;
  color: string;
}

export function resolveChartSpec(
  lower: string,
  initialChartType: CustomChartType,
  categoryFilter?: TransactionCategory,
): ChartSpec {
  let chartType = initialChartType;
  let metric: CustomChartMetric = "expense_by_category";
  let title = "Pengeluaran per kategori";
  let subtitle = "Ringkasan bulan berjalan";
  let limit: number | undefined;
  let color = "#6D28D9";

  const topMatch = lower.match(/\btop\s*(\d{1,2})\b/);
  if (
    /\b(cara bayar|metode|pembayaran|qris|ewallet|e-wallet|transfer|tunai)\b/.test(
      lower,
    )
  ) {
    metric = "expense_by_payment";
    title = categoryFilter ? `Cara bayar ${categoryFilter}` : "Cara bayar terbanyak";
    subtitle = "Perbandingan metode pembayaran";
    color = "#0ea5e9";
  } else if (/\b(terbesar|paling besar|termahal|top\s*\d+)\b/.test(lower)) {
    metric = "top_expenses";
    limit = topMatch ? Math.min(10, Math.max(3, Number(topMatch[1]))) : 5;
    title = categoryFilter
      ? `Top ${limit} ${categoryFilter}`
      : `Top ${limit} pengeluaran terbesar`;
    subtitle = "Urutan dari nominal paling tinggi";
    color = "#f97316";
  } else if (/\b(minggu|mingguan|pekan|per minggu)\b/.test(lower)) {
    metric = "expense_weekly";
    title = categoryFilter ? `${categoryFilter} per minggu` : "Pengeluaran per minggu";
    subtitle = "Total belanja tiap pekan";
    color = "#6366f1";
  } else if (
    /\b(masuk.*keluar|keluar.*masuk|pemasukan.*pengeluaran|vs)\b/.test(lower)
  ) {
    metric = "income_vs_expense_daily";
    title = "Uang masuk vs keluar";
    subtitle = "Perbandingan harian bulan ini";
    color = "#6D28D9";
  } else if (
    /\b(hari|harian|tanggal|per hari|tren)\b/.test(lower) ||
    categoryFilter
  ) {
    metric = "expense_daily";
    title = categoryFilter ? `${categoryFilter} harian` : "Pengeluaran harian";
    subtitle = categoryFilter
      ? `Khusus kategori ${categoryFilter}`
      : "Pergerakan pengeluaran tiap tanggal";
    color = "#6D28D9";
    if (!/\b(bar|batang|pie|donat)\b/.test(lower)) {
      chartType = "area";
    }
  } else if (/\b(kategori|pos)\b/.test(lower)) {
    metric = "expense_by_category";
    title = "Pengeluaran per kategori";
    subtitle = "Perbandingan pos terbesar";
    if (!/\b(bar|batang|garis|line|area)\b/.test(lower)) {
      chartType = "donut";
    }
  }

  return { chartType, metric, title, subtitle, limit, color };
}
