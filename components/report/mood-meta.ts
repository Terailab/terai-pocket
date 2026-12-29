import type { SummarySnapshot } from "@/lib/schema";

export function moodMeta(status: SummarySnapshot["paceStatus"]) {
  switch (status) {
    case "aman":
      return {
        label: "Masih aman",
        message: "Belanjamu masih lebih santai dibanding tanggal hari ini.",
        pill: "bg-brand-soft text-brand-700 ring-brand-200/80 dark:text-brand-300 dark:ring-brand-500/40",
        dot: "bg-brand-500",
        barColor: "bg-brand-500",
      };
    case "waspada":
      return {
        label: "Mulai ngebut",
        message: "Pemakaian mulai mendahului tanggal hari ini, yuk rem pelan-pelan.",
        pill: "bg-warning-soft text-warning ring-warning-border",
        dot: "bg-warning",
        barColor: "bg-warning",
      };
    case "defisit":
      return {
        label: "Lewat batas",
        message: "Pengeluaran sudah melewati anggaran bulan ini. Fokus kebutuhan utama dulu ya.",
        pill: "bg-danger-soft text-danger ring-danger-border",
        dot: "bg-danger",
        barColor: "bg-danger",
      };
    default:
      return {
        label: "Mulai catat",
        message: "Tambahkan uang masuk atau atur anggaran sendiri supaya progresnya terlihat.",
        pill: "bg-surface-muted text-muted ring-line",
        dot: "bg-subtle",
        barColor: "bg-line-strong",
      };
  }
}

export type MoodMeta = ReturnType<typeof moodMeta>;
