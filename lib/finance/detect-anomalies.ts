import type { CategoryBreakdownItem } from "@/lib/schema";
import { formatRupiah } from "./format-rupiah";

export function detectAnomalies(
  breakdown: CategoryBreakdownItem[],
  budgetBase: number,
  expense: number,
): string[] {
  const anomalies: string[] = [];
  if (expense <= 0) return anomalies;

  const fnb = breakdown.find((b) => b.category === "Makanan & Minuman");
  if (fnb && fnb.sharePercent >= 40) {
    anomalies.push(
      `Pengeluaran Makanan & Minuman mencapai ${fnb.sharePercent.toFixed(0)}% dari total keluar bulan ini.`,
    );
  }

  const hiburan = breakdown.find((b) => b.category === "Hiburan");
  if (hiburan && hiburan.sharePercent >= 20) {
    anomalies.push(
      `Pos Hiburan sudah menyentuh ${hiburan.sharePercent.toFixed(0)}% (${formatRupiah(hiburan.total)}).`,
    );
  }

  const belanja = breakdown.find((b) => b.category === "Belanja");
  if (belanja && belanja.sharePercent >= 30) {
    anomalies.push(
      `Belanja mendominasi ${belanja.sharePercent.toFixed(0)}% pengeluaran (${formatRupiah(belanja.total)}).`,
    );
  }

  if (budgetBase > 0 && expense > budgetBase * 0.9) {
    anomalies.push(
      `Total pengeluaran sudah melewati ${Math.round((expense / budgetBase) * 100)}% dari anggaran bulan ini.`,
    );
  }

  return anomalies.slice(0, 3);
}
