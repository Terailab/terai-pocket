"use client";

import React from "react";
import { Wallet } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";

interface DailySafeSpendCalloutProps {
  summary: SummarySnapshot;
}

export function DailySafeSpendCallout({
  summary,
}: DailySafeSpendCalloutProps) {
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
    subtitle = `Sisa ${formatRupiah(summary.remainingBudget)} untuk ${summary.daysLeftInMonth} hari tersisa.`;
  }

  const isDeficit = summary.paceStatus === "defisit";

  return (
    <section
      aria-labelledby="daily-safe-spend-title"
      className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-[24px] border border-summary-safe-border bg-summary-safe p-3.5 sm:p-5"
    >
      <div className="flex items-center justify-between gap-1 sm:gap-2">
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-summary-safe-icon-bg text-summary-safe-icon-text sm:h-8 sm:w-8"
        >
          <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </span>
        <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-summary-safe-chip px-1.5 py-1 text-[10px] font-semibold leading-none text-summary-safe-chip-text tabular-nums sm:px-2 sm:text-caption">
          Hari ke-{summary.daysElapsed}/{summary.totalDaysInMonth}
        </span>
      </div>

      <h3
        id="daily-safe-spend-title"
        className="mt-3 whitespace-nowrap text-[clamp(8px,2.5vw,11px)] font-bold uppercase leading-none tracking-[0.03em] text-summary-safe-muted"
      >
        Jatah aman hari ini
      </h3>
      <p
        className={`mt-2 text-2xl font-bold leading-none tracking-tight tabular-nums sm:text-[28px] ${
          isDeficit ? "text-summary-safe-negative" : "text-summary-safe-text"
        }`}
      >
        {value}
      </p>
      <p className="mt-2 text-caption leading-snug text-summary-safe-muted tabular-nums">
        {subtitle}
      </p>
    </section>
  );
}
