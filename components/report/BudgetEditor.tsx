"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";

interface BudgetEditorProps {
  summary: SummarySnapshot;
  budgetInput: string;
  setBudgetInput: (value: string) => void;
  showReset: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onResetToIncome: () => void;
  onClose: () => void;
}

export function BudgetEditor({
  summary,
  budgetInput,
  setBudgetInput,
  showReset,
  onSubmit,
  onResetToIncome,
  onClose,
}: BudgetEditorProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-brand-200 bg-surface p-3.5 text-label shadow-card dark:border-brand-500/40"
    >
      <span className="font-medium text-ink">
        Batas anggaran {summary.monthLabel}:
      </span>
      <input
        type="text"
        inputMode="numeric"
        value={budgetInput}
        onChange={(e) => setBudgetInput(e.target.value)}
        placeholder="Misal: 4500000"
        className="min-h-11 w-40 rounded-xl border border-line bg-surface-muted px-3 py-1.5 font-medium tabular-nums text-ink placeholder:text-subtle focus:border-brand-500 focus:bg-surface focus:outline-none"
      />
      <button
        type="submit"
        className="min-h-11 rounded-xl bg-brand-600 px-3.5 py-1.5 text-label font-medium text-white hover:bg-brand-700 cursor-pointer"
      >
        Simpan
      </button>
      {showReset && (
        <button
          type="button"
          onClick={onResetToIncome}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-surface-muted px-2.5 py-1.5 text-label text-muted hover:bg-line hover:text-ink cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Ikut uang masuk
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="ml-auto inline-flex min-h-11 items-center rounded-xl px-2.5 py-1.5 text-label text-muted hover:text-ink cursor-pointer"
      >
        Batal
      </button>
    </form>
  );
}
