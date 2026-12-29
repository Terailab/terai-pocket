import type { SummarySnapshot } from "@/lib/schema";

export function moodMeta(status: SummarySnapshot["paceStatus"]) {
  switch (status) {
    case "aman":
      return {
        label: "Masih aman",
        message: "Belanjamu masih lebih santai dibanding tanggal hari ini.",
        pill: "bg-brand-50 text-brand-700 ring-brand-200/80 dark:bg-brand-600/20 dark:text-[#b4a9ff] dark:ring-brand-500/35",
        dot: "bg-brand-500",
        barColor: "bg-brand-500",
      };
    case "waspada":
      return {
        label: "Mulai ngebut",
        message: "Pemakaian mulai mendahului tanggal hari ini, yuk rem pelan-pelan.",
        pill: "bg-amber-50 text-amber-800 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
        dot: "bg-amber-500",
        barColor: "bg-amber-500",
      };
    case "defisit":
      return {
        label: "Lewat batas",
        message: "Pengeluaran sudah melewati anggaran bulan ini. Fokus kebutuhan utama dulu ya.",
        pill: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
        dot: "bg-rose-500",
        barColor: "bg-rose-500",
      };
    default:
      return {
        label: "Mulai catat",
        message: "Tambahkan uang masuk atau atur anggaran sendiri supaya progresnya terlihat.",
        pill: "bg-zinc-100 text-zinc-600 ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700",
        dot: "bg-zinc-400",
        barColor: "bg-zinc-300 dark:bg-zinc-600",
      };
  }
}

export type MoodMeta = ReturnType<typeof moodMeta>;
