"use client";

import React from "react";
import { Wallet } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";

const TONES: Record<
  SummarySnapshot["paceStatus"],
  { wrap: string; icon: string; value: string }
> = {
  aman: {
    wrap: "border-brand-200 bg-brand-soft/70 dark:border-brand-500/30 dark:bg-brand-soft/50",
    icon: "bg-surface text-brand-600 dark:text-brand-400",
    value: "text-ink",
  },
  waspada: {
    wrap: "border-warning-border bg-warning-soft/70 dark:bg-warning-soft/60",
    icon: "bg-surface text-warning",
    value: "text-ink",
  },
  defisit: {
    wrap: "border-danger-border bg-danger-soft/70 dark:bg-danger-soft/60",
    icon: "bg-surface text-danger",
    value: "text-danger",
  },
  belum_ada_anggaran: {
    wrap: "border-line bg-surface",
    icon: "bg-surface-muted text-muted",
    value: "text-ink",
  },
};

interface DailySafeSpendCalloutProps {
  summary: SummarySnapshot;
}

export function DailySafeSpendCallout({
  summary,
}: DailySafeSpendCalloutProps) {
  const tone = TONES[summary.paceStatus];
  const value =
    summary.paceStatus === "belum_ada_anggaran"
      ? "Belum diatur"
      : formatRupiah(summary.dailySafeSpend);

  let subtitle: string;
  if (summary.paceStatus === "belum_ada_anggaran") {
    subtitle =
      "Catat uang masuk atau atur target supaya jatah harian terhitung.";
  } else if (summary.remainingBudget < 0) {
    subtitle = "Sisa anggaran sudah minus. Fokus kebutuhan utama dulu ya.";
  } else if (summary.remainingBudget === 0) {
    subtitle = "Anggaran bulan ini sudah terpakai habis.";
  } else {
    subtitle = `Dihitung dari sisa ${formatRupiah(summary.remainingBudget)} untuk ${summary.daysLeftInMonth} hari tersisa.`;
  }

  return (
    <section
      aria-labelledby="daily-safe-spend-title"
      className={`flex items-center gap-3 rounded-2xl border p-3.5 shadow-card sm:gap-4 sm:p-4 ${tone.wrap}`}
    >
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}
      >
        <Wallet className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p
          id="daily-safe-spend-title"
          className="text-caption font-medium text-muted"
        >
          Jatah aman hari ini
        </p>
        <p
          className={`mt-0.5 truncate text-xl font-bold leading-tight tracking-tight tabular-nums sm:text-2xl ${tone.value}`}
        >
          {value}
        </p>
        <p className="mt-1 text-caption leading-snug text-muted">{subtitle}</p>
      </div>

      <div className="hidden shrink-0 border-l border-line/70 pl-4 text-right sm:block">
        <p className="text-caption font-medium text-muted">Hari ke-</p>
        <p className="mt-0.5 text-body font-semibold text-ink tabular-nums">
          {summary.daysElapsed}/{summary.totalDaysInMonth}
        </p>
      </div>
    </section>
  );
}
