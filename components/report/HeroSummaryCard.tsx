"use client";

import React, { useState } from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import type { ReportInsights } from "@/lib/report";
import { SummaryMetricsRow } from "./SummaryMetricsRow";

interface HeroSummaryCardProps {
  summary: SummarySnapshot;
  insights: ReportInsights;
  selectedMonth: string;
  monthOptions: Array<{ key: string; label: string }>;
  onSelectMonth: (monthKey: string) => void;
}

function HeroIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 150"
      fill="none"
      className="h-auto w-full"
    >
      <circle
        cx="116"
        cy="72"
        r="54"
        className="fill-summary-illustration-surface-alt"
        opacity="0.18"
      />
      <rect
        x="26"
        y="54"
        width="112"
        height="70"
        rx="16"
        className="fill-summary-illustration-surface stroke-summary-illustration-accent"
        strokeWidth="3"
      />
      <rect
        x="42"
        y="34"
        width="74"
        height="46"
        rx="10"
        className="fill-summary-illustration-highlight"
      />
      <rect
        x="52"
        y="46"
        width="24"
        height="5"
        rx="2.5"
        className="fill-summary-illustration-surface"
      />
      <rect
        x="52"
        y="56"
        width="14"
        height="5"
        rx="2.5"
        className="fill-summary-illustration-surface"
        opacity="0.7"
      />
      <rect
        x="90"
        y="76"
        width="48"
        height="28"
        rx="14"
        className="fill-summary-illustration-accent"
      />
      <circle
        cx="114"
        cy="90"
        r="5.5"
        className="fill-summary-illustration-surface"
      />
      <circle
        cx="146"
        cy="34"
        r="17"
        className="fill-summary-illustration-surface stroke-summary-illustration-accent"
        strokeWidth="3"
      />
      <path
        d="M141 34h10M146 29v10"
        className="stroke-summary-illustration-accent"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroSummaryCard({
  summary,
  insights,
  selectedMonth,
  monthOptions,
  onSelectMonth,
}: HeroSummaryCardProps) {
  const [isHidden, setIsHidden] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-summary-hero-border bg-summary-hero p-4 sm:p-6">
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            <span className="text-[11px] font-bold uppercase leading-none tracking-[0.08em] text-summary-hero-muted sm:text-caption sm:tracking-[0.12em]">
              Total Saldo
            </span>
            <button
              type="button"
              onClick={() => setIsHidden((value) => !value)}
              aria-pressed={isHidden}
              aria-label={
                isHidden ? "Tampilkan total saldo" : "Sembunyikan total saldo"
              }
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-summary-chip text-summary-chip-text transition hover:opacity-80 active:scale-95 cursor-pointer sm:h-7 sm:w-7"
            >
              {isHidden ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>

            <label className="relative inline-flex shrink-0 items-center gap-1 rounded-full bg-summary-pill px-2 py-1 text-[10px] font-semibold leading-none text-summary-pill-text transition hover:opacity-90 tabular-nums sm:px-2.5 sm:text-[11px]">
              <span className="whitespace-nowrap">{summary.monthLabel}</span>
              <ChevronDown aria-hidden="true" className="h-3 w-3" />
              <select
                value={selectedMonth}
                onChange={(event) => onSelectMonth(event.target.value)}
                aria-label="Pilih bulan laporan"
                className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
              >
                {monthOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p
            aria-live="polite"
            className="mt-3 font-mono text-[26px] font-bold leading-none tracking-[-0.04em] text-summary-hero-text tabular-nums sm:text-[40px]"
          >
            {isHidden ? "Rp••••••" : formatRupiah(summary.net)}
          </p>
          <p className="mt-2 text-caption font-medium text-summary-hero-muted">
            Selisih arus kas bulan ini
          </p>
        </div>

        <div className="w-14 shrink-0 pt-1 sm:w-36 sm:pt-0">
          <HeroIllustration />
        </div>
      </div>

      <SummaryMetricsRow summary={summary} insights={insights} />
    </div>
  );
}
