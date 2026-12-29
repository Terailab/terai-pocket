import type { SummarySnapshot } from "@/lib/schema";
import { formatShortRupiah } from "@/lib/finance";
import type { PaceMeta } from "./types";

export function getPaceMeta(summary: SummarySnapshot): PaceMeta {
  switch (summary.paceStatus) {
    case "aman":
      return {
        label:
          summary.dailySafeSpend > 0
            ? `Aman · ${formatShortRupiah(summary.dailySafeSpend)}/hari`
            : "Aman",
        pill: "bg-brand-50 text-brand-700 ring-brand-200/80 dark:bg-brand-600/20 dark:text-[#b4a9ff] dark:ring-brand-500/35",
        dot: "bg-brand-500",
        bar: "bg-brand-500",
      };
    case "waspada":
      return {
        label:
          summary.dailySafeSpend > 0
            ? `Ngebut · ${formatShortRupiah(summary.dailySafeSpend)}/hari`
            : "Mulai ngebut",
        pill: "bg-amber-50 text-amber-800 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
        dot: "bg-amber-500",
        bar: "bg-amber-500",
      };
    case "defisit":
      return {
        label: "Lewat batas",
        pill: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
        dot: "bg-rose-500",
        bar: "bg-rose-500",
      };
    default:
      return {
        label: "Belum diatur",
        pill: "bg-zinc-100 text-zinc-600 ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700",
        dot: "bg-zinc-400",
        bar: "bg-zinc-300 dark:bg-zinc-600",
      };
  }
}
