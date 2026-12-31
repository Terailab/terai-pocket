"use client";

import React from "react";
import { BarChart3, Flame, PenLine, Sparkles, Wallet } from "lucide-react";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

const OPTIONS = [
  { label: FOLLOW_UP_TEMPLATES.logExpense.label, icon: PenLine },
  { label: FOLLOW_UP_TEMPLATES.logIncome.label, icon: Wallet },
  { label: FOLLOW_UP_TEMPLATES.monthlySummary.label, icon: BarChart3 },
  { label: FOLLOW_UP_TEMPLATES.topSpending.label, icon: Flame },
];

interface ChatQuickStartProps {
  isOffline: boolean;
  onSelect: (label: string) => void;
}

export function ChatQuickStart({
  isOffline,
  onSelect,
}: ChatQuickStartProps) {
  return (
    <div className="mx-auto mt-4 w-full max-w-md rounded-2xl border border-line bg-surface p-5 text-center shadow-card sm:mt-8 sm:p-6">
      <span
        aria-hidden="true"
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-600 dark:text-foreground"
      >
        <Sparkles className="h-5 w-5" />
      </span>
      <h2 className="mt-3 text-base font-semibold text-ink">
        Mau catat apa hari ini?
      </h2>
      <p className="mt-1 text-body text-muted">
        Pilih contoh untuk mengisi kolom chat, lalu sesuaikan dengan transaksimu.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {OPTIONS.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            disabled={isOffline}
            onClick={() => onSelect(label)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-background px-2.5 py-2 text-label font-medium text-ink transition hover:border-brand-300 hover:bg-brand-soft hover:text-brand-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer dark:hover:border-line-strong dark:hover:text-foreground"
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-caption text-muted">
        Bisa juga langsung ketik, misalnya “kopi 24rb qris”.
      </p>
    </div>
  );
}
